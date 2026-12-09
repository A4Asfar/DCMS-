<?php
/**
 * SAVE NEW CORRESPONDENCE DOCUMENT (INCOMING / OUTGOING)
 */

date_default_timezone_set('Asia/Karachi');

$dataFile = __DIR__ . '/../data/dispatches.json';
$uploadDir = __DIR__ . '/../uploads/';

if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

// Load existing documents
$dispatches = [];
if (file_exists($dataFile)) {
    $raw = file_get_contents($dataFile);
    $dispatches = json_decode($raw, true) ?: [];
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $ref_no = trim($_POST['ref_no'] ?? '');
    // Empty here also means the upload was too large and PHP dropped the whole form
    if ($ref_no === '') {
        http_response_code(400);
        exit('Reference number is missing.');
    }
    $job_no = trim($_POST['job_no'] ?? '');
    $access = trim($_POST['access'] ?? 'All');
    $type = trim($_POST['type'] ?? 'Letter');
    $delivery = trim($_POST['Delivery'] ?? 'Outgoing');
    $file_no = trim($_POST['File_No'] ?? '');
    $doc_from = trim($_POST['doc_from'] ?? 'NESPAK');
    $from_place = trim($_POST['from_place'] ?? 'Islamabad');
    $doc_to = trim($_POST['doc_to'] ?? '');
    $to_place = trim($_POST['to_place'] ?? 'Islamabad');
    
    $year = trim($_POST['year'] ?? date('Y'));
    $month = str_pad(trim($_POST['month'] ?? date('m')), 2, '0', STR_PAD_LEFT);
    $day = str_pad(trim($_POST['day'] ?? date('d')), 2, '0', STR_PAD_LEFT);
    $docDate = "$year-$month-$day";

    $confidential = !empty($_POST['confidential']) ? 'confidential' : 'standard';
    $contracts = !empty($_POST['contracts']) ? '1' : '0';
    $subject = trim($_POST['subject'] ?? '');
    $sub_subject = trim($_POST['sub_subject'] ?? '');
    $keywords = trim($_POST['keywords'] ?? '');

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

    // Determine dispatch number if outgoing
    $dispatchNo = 'D-' . rand(405, 999);
    if ($delivery === 'Outgoing') {
        $maxSeq = 100; // Dispatch numbers continue from here
        foreach ($dispatches as $d) {
            if (ctype_digit((string) ($d['dispatch_no'] ?? ''))) {
                $num = intval($d['dispatch_no']);
                if ($num > $maxSeq) $maxSeq = $num;
            }
        }
        $dispatchNo = (string) ($maxSeq + 1);
    }

    $newEntry = [
        'id' => 'doc_' . time() . '_' . rand(100, 999),
        'dispatch_no' => $dispatchNo,
        'ref_no' => $ref_no,
        'job_no' => $job_no,
        'access' => $access,
        'type' => $type,
        'delivery' => $delivery,
        'file_no' => $file_no,
        'doc_from' => $doc_from,
        'from_place' => $from_place,
        'doc_to' => $doc_to,
        'to_place' => $to_place,
        'date' => $docDate,
        'confidential' => $confidential,
        'contracts' => $contracts,
        'subject' => $subject,
        'sub_subject' => $sub_subject,
        'keywords' => $keywords,
        'shared_gm' => '1',
        'issued_by' => 'Engr. Mukhtar Ahmad',
        'created_at' => date('Y-m-d H:i:s'),
        'files' => $savedFiles
    ];

    array_unshift($dispatches, $newEntry);
    if (file_put_contents($dataFile, json_encode($dispatches, JSON_PRETTY_PRINT)) === false) {
        http_response_code(500);
        exit('Could not save the record.');
    }

    // Tell the page if a chosen attachment did not upload
    $chosen = count(array_filter($_FILES['file']['name'] ?? [])) + count(array_filter($_FILES['file_pdf']['name'] ?? []));
    $fileFail = $chosen > count($savedFiles) ? '&filefail=1' : '';

    if ($delivery === 'Incoming') {
        header("Location: ../../PM/view_incoming_documents.html?saved=1$fileFail");
    } else {
        header("Location: ../../PM/view_all_documents.html?saved=1$fileFail");
    }
    exit;
}

header("Location: ../../PM/view_all_documents.html");
exit;
