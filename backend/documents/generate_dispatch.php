<?php
/**
 * GENERATE & ISSUE OFFICIAL DISPATCH NUMBER
 * Handles document archival, dispatch counter auto-increment, and file uploads.
 */

date_default_timezone_set('Asia/Karachi');

$dataFile = __DIR__ . '/../data/dispatches.json';
$uploadDir = __DIR__ . '/../uploads/';

if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

// Load existing dispatches
$dispatches = [];
if (file_exists($dataFile)) {
    $raw = file_get_contents($dataFile);
    $dispatches = json_decode($raw, true) ?: [];
}

// Find highest existing dispatch counter
$maxSeq = 100; // Dispatch numbers continue from here

foreach ($dispatches as $d) {
    if (ctype_digit((string) ($d['dispatch_no'] ?? ''))) {
        $num = intval($d['dispatch_no']);
        if ($num > $maxSeq) {
            $maxSeq = $num;
        }
    }
}

// Next official dispatch sequence
$nextSeq = $maxSeq + 1;
$dispatchNumber = (string) $nextSeq;

// Process Form Input
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $ref_no = trim($_POST['ref_no'] ?? '');
    // Empty here also means the upload was too large and PHP dropped the whole form
    if ($ref_no === '') {
        http_response_code(400);
        exit('Reference number is missing.');
    }
    $job_no = trim($_POST['job_no'] ?? '');
    $type = trim($_POST['type'] ?? 'Letter');
    $sharedGM = trim($_POST['SharedGM'] ?? '1');
    $confidential = !empty($_POST['confidential']) ? 'confidential' : 'standard';
    $subject = trim($_POST['subject'] ?? '');
    $sub_subject = trim($_POST['sub_subject'] ?? '');

    // Collect all recipients
    $recipients = [];
    $primaryDocTo = '';
    $primaryPlaceTo = '';

    for ($i = 1; $i <= 50; $i++) {
        if (!empty($_POST["doc_to$i"])) {
            $to = trim($_POST["doc_to$i"]);
            $place = trim($_POST["to_place$i"] ?? 'Islamabad');
            $recipients[] = [
                'doc_to' => $to,
                'to_place' => $place
            ];
            if ($primaryDocTo === '') {
                $primaryDocTo = $to;
                $primaryPlaceTo = $place;
            }
        }
    }

    if ($primaryDocTo === '') {
        $primaryDocTo = trim($_POST['doc_to'] ?? 'Unspecified Recipient');
        $primaryPlaceTo = trim($_POST['to_place'] ?? 'Islamabad');
    }

    // Process file uploads
    $savedFiles = [];
    if (!empty($_FILES['file']['name'][0])) {
        foreach ($_FILES['file']['tmp_name'] as $idx => $tmpName) {
            if (!empty($tmpName) && is_uploaded_file($tmpName)) {
                $origName = basename($_FILES['file']['name'][$idx]);
                if (!preg_match('/\.(jpe?g|png|gif|webp|pdf)$/i', $origName)) {
                    continue; // only images and PDFs are accepted
                }
                $safeName = time() . '_' . rand(100, 999) . '_' . preg_replace('/[^a-zA-Z0-9_\.-]/', '_', $origName);
                if (move_uploaded_file($tmpName, $uploadDir . $safeName)) {
                    $savedFiles[] = [
                        'type' => 'image',
                        'name' => $origName,
                        'file' => $safeName
                    ];
                }
            }
        }
    }

    if (!empty($_FILES['file_pdf']['name'][0])) {
        foreach ($_FILES['file_pdf']['tmp_name'] as $idx => $tmpName) {
            if (!empty($tmpName) && is_uploaded_file($tmpName)) {
                $origName = basename($_FILES['file_pdf']['name'][$idx]);
                if (!preg_match('/\.(jpe?g|png|gif|webp|pdf)$/i', $origName)) {
                    continue; // only images and PDFs are accepted
                }
                $safeName = time() . '_pdf_' . rand(100, 999) . '_' . preg_replace('/[^a-zA-Z0-9_\.-]/', '_', $origName);
                if (move_uploaded_file($tmpName, $uploadDir . $safeName)) {
                    $savedFiles[] = [
                        'type' => 'pdf',
                        'name' => $origName,
                        'file' => $safeName
                    ];
                }
            }
        }
    }

    $newEntry = [
        'id' => 'disp_' . time() . '_' . rand(100, 999),
        'dispatch_no' => $dispatchNumber,
        'ref_no' => $ref_no,
        'job_no' => $job_no,
        'type' => $type,
        'delivery' => 'Outgoing',
        'from_place' => 'Islamabad',
        'doc_to' => $primaryDocTo,
        'to_place' => $primaryPlaceTo,
        'recipients' => $recipients,
        'subject' => $subject,
        'sub_subject' => $sub_subject,
        'confidential' => $confidential,
        'shared_gm' => $sharedGM,
        'date' => date('Y-m-d'),
        'issued_by' => 'Engr. Mukhtar Ahmad',
        'created_at' => date('Y-m-d H:i:s'),
        'files' => $savedFiles
    ];

    // Editing an issued dispatch keeps its number, date and files
    $editId = trim($_POST['id'] ?? '');
    $updated = false;
    if ($editId !== '') {
        foreach ($dispatches as $i => $d) {
            if (($d['id'] ?? '') !== $editId) {
                continue;
            }
            foreach (['id', 'dispatch_no', 'date', 'issued_by', 'created_at'] as $key) {
                $newEntry[$key] = $d[$key] ?? $newEntry[$key];
            }
            $newEntry['files'] = array_merge($d['files'] ?? [], $savedFiles);
            $newEntry['updated_at'] = date('Y-m-d H:i:s');
            $dispatches[$i] = $newEntry;
            $dispatchNumber = $newEntry['dispatch_no'];
            $updated = true;
            break;
        }
        if (!$updated) {
            http_response_code(404);
            exit('Dispatch to update was not found.');
        }
    } else {
        // Prepend new entry
        array_unshift($dispatches, $newEntry);
    }
    if (file_put_contents($dataFile, json_encode($dispatches, JSON_PRETTY_PRINT)) === false) {
        http_response_code(500);
        exit('Could not save the record.');
    }

    // Tell the page if a chosen attachment did not upload
    $chosen = count(array_filter($_FILES['file']['name'] ?? [])) + count(array_filter($_FILES['file_pdf']['name'] ?? []));
    $fileFail = $chosen > count($savedFiles) ? '&filefail=1' : '';

    // Redirect with issued details
    $redirectUrl = '../../PM/view_Dispatch_number.html?issued=' . urlencode($dispatchNumber) 
                 . '&ref=' . urlencode($newEntry['ref_no'])
                 . '&status=success'
                 . ($updated ? '&updated=1' : '')
                 . $fileFail;
    header("Location: $redirectUrl");
    exit;
}

// Fallback redirect
header("Location: ../../PM/view_Dispatch_number.html");
exit;
