<?php
// Prototype handler for edit_document.html: passes the edited values to view_document.html
// in the link. Nothing is stored; the real backend will save and load the record.
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $fields = [
        'ref' => 'ref_no', 'job' => 'job_no', 'diary' => 'File_No', 'type' => 'type',
        'delivery' => 'Delivery', 'from' => 'doc_from', 'from_place' => 'from_place',
        'to' => 'doc_to', 'to_place' => 'to_place', 'contracts' => 'contracts',
        'confidential' => 'confidential', 'subject' => 'subject', 'sub_subject' => 'sub_subject',
    ];

    $query = ['updated' => '1'];
    foreach ($fields as $param => $name) {
        $query[$param] = trim($_POST[$name] ?? '');
    }
    $query['date'] = sprintf('%04d-%02d-%02d', $_POST['year'] ?? 0, $_POST['month'] ?? 0, $_POST['day'] ?? 0);

    // Handle PDF Upload replacement
    if (isset($_FILES['file_pdf']) && $_FILES['file_pdf']['error'] === UPLOAD_ERR_OK) {
        $uploaded_name = basename($_FILES['file_pdf']['name']);
        $target_dir = __DIR__ . '/../DBDocs/';
        if (!is_dir($target_dir)) {
            mkdir($target_dir, 0777, true);
        }
        if (move_uploaded_file($_FILES['file_pdf']['tmp_name'], $target_dir . $uploaded_name)) {
            $query['pdf'] = $uploaded_name;
        }
    }

    $hash = http_build_query(['keywords' => $_POST['keywords'] ?? ''], '', '&', PHP_QUERY_RFC3986);
    header('Location: view_document.html?' . http_build_query($query) . '#' . $hash);
    exit;
}

header("Location: view_document.html");
exit;
?>
