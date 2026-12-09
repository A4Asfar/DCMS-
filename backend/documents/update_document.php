<?php
/**
 * UPDATE AN EXISTING DOCUMENT (edit_document.html)
 * Saves the edited fields, removes ticked attachments and adds newly uploaded ones.
 * Sample records without an id in the JSON file are not stored: their values are only
 * passed on to view_document.html, as before.
 */
date_default_timezone_set('Asia/Karachi');

$dataFile = __DIR__ . '/../data/dispatches.json';
$uploadDir = __DIR__ . '/../uploads/';
$legacyPdfDir = __DIR__ . '/../../DBDocs/';

function saveUpload($tmpName, $origName, $prefix, $dir)
{
    if (empty($tmpName) || !is_uploaded_file($tmpName)) {
        return null;
    }
    $origName = basename($origName);
    if (!preg_match('/\.(jpe?g|png|gif|webp|pdf)$/i', $origName)) {
        return null; // only images and PDFs are accepted
    }
    $safeName = $prefix . time() . '_' . rand(100, 999) . '_' . preg_replace('/[^a-zA-Z0-9_\.-]/', '_', $origName);
    return move_uploaded_file($tmpName, $dir . $safeName)
        ? ['name' => $origName, 'file' => $safeName]
        : null;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ../../PM/view_document.html');
    exit;
}

$post = fn($key) => trim($_POST[$key] ?? '');
$date = sprintf('%04d-%02d-%02d', $_POST['year'] ?? 0, $_POST['month'] ?? 0, $_POST['day'] ?? 0);
$confidential = in_array($post('confidential'), ['1', 'confidential'], true) ? 'confidential' : 'standard';

$records = [];
if (file_exists($dataFile)) {
    $records = json_decode(file_get_contents($dataFile), true) ?: [];
}
$id = $post('id');
$index = null;
foreach ($records as $i => $r) {
    if ($id !== '' && ($r['id'] ?? '') === $id) {
        $index = $i;
        break;
    }
}

$pdfName = '';
if ($index !== null) {
    $record = $records[$index];
    $files = $record['files'] ?? [];

    // Remove the attachments that were ticked for deletion
    $remove = array_map('basename', (array) ($_POST['delete_file'] ?? []));
    $files = array_values(array_filter($files, function ($f) use ($remove, $uploadDir) {
        if (!in_array($f['file'] ?? '', $remove, true)) {
            return true;
        }
        $path = $uploadDir . basename($f['file']);
        if (is_file($path)) {
            unlink($path);
        }
        return false;
    }));

    // A new PDF replaces the current one
    if (!empty($_FILES['file_pdf']['tmp_name']) && is_string($_FILES['file_pdf']['tmp_name'])) {
        $pdf = saveUpload($_FILES['file_pdf']['tmp_name'], $_FILES['file_pdf']['name'], 'pdf_', $uploadDir);
        if ($pdf) {
            foreach ($files as $f) {
                if (($f['type'] ?? '') === 'pdf' && is_file($uploadDir . basename($f['file']))) {
                    unlink($uploadDir . basename($f['file']));
                }
            }
            $files = array_values(array_filter($files, fn($f) => ($f['type'] ?? '') !== 'pdf'));
            $files[] = ['type' => 'pdf'] + $pdf;
        }
    }

    // Additional images
    foreach ((array) ($_FILES['file']['tmp_name'] ?? []) as $i => $tmp) {
        $img = saveUpload($tmp, $_FILES['file']['name'][$i], 'img_', $uploadDir);
        if ($img) {
            $files[] = ['type' => 'image'] + $img;
        }
    }

    $record = array_merge($record, [
        'ref_no' => $post('ref_no'), 'job_no' => $post('job_no'), 'access' => $post('access'),
        'type' => $post('type'), 'delivery' => $post('Delivery') ?: 'Outgoing', 'file_no' => $post('File_No'),
        'doc_from' => $post('doc_from'), 'from_place' => $post('from_place'),
        'doc_to' => $post('doc_to'), 'to_place' => $post('to_place'),
        'date' => $date, 'confidential' => $confidential, 'contracts' => $post('contracts') === '1' ? '1' : '0',
        'subject' => $post('subject'), 'sub_subject' => $post('sub_subject'), 'keywords' => $post('keywords'),
        'files' => $files,
    ]);
    if (!empty($record['recipients'][0])) {
        $record['recipients'][0] = ['doc_to' => $record['doc_to'], 'to_place' => $record['to_place']];
    }
    $record['updated_at'] = date('Y-m-d H:i:s');
    $records[$index] = $record;

    if (file_put_contents($dataFile, json_encode($records, JSON_PRETTY_PRINT)) === false) {
        http_response_code(500);
        exit('Could not save the record.');
    }
} elseif (isset($_FILES['file_pdf']) && $_FILES['file_pdf']['error'] === UPLOAD_ERR_OK) {
    // Sample record: keep the old behaviour of storing the replacement PDF in DBDocs
    $name = basename($_FILES['file_pdf']['name']);
    if (!is_dir($legacyPdfDir)) {
        mkdir($legacyPdfDir, 0777, true);
    }
    if (move_uploaded_file($_FILES['file_pdf']['tmp_name'], $legacyPdfDir . $name)) {
        $pdfName = $name;
    }
}

$query = [
    'updated' => '1', 'id' => $index !== null ? $id : '',
    'ref' => $post('ref_no'), 'job' => $post('job_no'), 'diary' => $post('File_No'), 'type' => $post('type'),
    'delivery' => $post('Delivery'), 'from' => $post('doc_from'), 'from_place' => $post('from_place'),
    'to' => $post('doc_to'), 'to_place' => $post('to_place'), 'contracts' => $post('contracts'),
    'confidential' => $post('confidential'), 'subject' => $post('subject'), 'sub_subject' => $post('sub_subject'),
    'date' => $date,
];
if ($pdfName !== '') {
    $query['pdf'] = $pdfName;
}
$hash = http_build_query(['keywords' => $post('keywords')], '', '&', PHP_QUERY_RFC3986);
header('Location: ../../PM/view_document.html?' . http_build_query($query) . '#' . $hash);
exit;
