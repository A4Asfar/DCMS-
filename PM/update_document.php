<?php
// Functional handler for edit_document.html so ALL edited fields (including Incoming/Outgoing) & PDF immediately reflect on view_document.html
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $ref_no      = htmlspecialchars($_POST['ref_no'] ?? '156/321/JZ/01/056');
    $job_no      = htmlspecialchars($_POST['job_no'] ?? '99');
    $file_no     = htmlspecialchars($_POST['File_No'] ?? '546');
    $type        = htmlspecialchars($_POST['type'] ?? 'Letter');
    $delivery    = htmlspecialchars($_POST['Delivery'] ?? 'Incoming');
    $doc_from    = htmlspecialchars($_POST['doc_from'] ?? 'Jahan zaib, Resident Engineer');
    $from_place  = htmlspecialchars($_POST['from_place'] ?? 'Islamabad');
    $doc_to      = htmlspecialchars($_POST['doc_to'] ?? 'Salman Shahid');
    $to_place    = htmlspecialchars($_POST['to_place'] ?? 'Islamabad');
    $year        = htmlspecialchars($_POST['year'] ?? '2026');
    $month       = str_pad(htmlspecialchars($_POST['month'] ?? '11'), 2, '0', STR_PAD_LEFT);
    $day         = str_pad(htmlspecialchars($_POST['day'] ?? '03'), 2, '0', STR_PAD_LEFT);
    $date_issue  = "$year-$month-$day";
    $contracts   = ($_POST['contracts'] ?? '0') === '1' ? '1 (Yes)' : '0 (No)';
    $subject     = htmlspecialchars($_POST['subject'] ?? 'Sludge Tank');
    $sub_subject = htmlspecialchars($_POST['sub_subject'] ?? '');
    $keywords    = nl2br(htmlspecialchars($_POST['keywords'] ?? ''));

    // Determine badge class for Incoming vs Outgoing
    $badge_class = (strtolower($delivery) === 'outgoing') ? 'badge badge-outgoing' : 'badge badge-incoming';

    // Handle PDF Upload replacement
    $pdf_uploaded = false;
    $pdf_name = '';
    if (isset($_FILES['file_pdf']) && $_FILES['file_pdf']['error'] === UPLOAD_ERR_OK) {
        $uploaded_name = basename($_FILES['file_pdf']['name']);
        $target_dir = __DIR__ . '/../DBDocs/';
        if (!is_dir($target_dir)) {
            mkdir($target_dir, 0777, true);
        }
        $target_file = $target_dir . $uploaded_name;
        if (move_uploaded_file($_FILES['file_pdf']['tmp_name'], $target_file)) {
            $pdf_name = $uploaded_name;
            $pdf_uploaded = true;
        }
    }

    $view_file = __DIR__ . '/view_document.html';
    if (file_exists($view_file)) {
        $html = file_get_contents($view_file);

        // Update Top Badge (Incoming Letter / Outgoing Letter)
        $html = preg_replace(
            '/<span id="dossierBadgeType" class="[^"]*">[^<]*<\/span>/',
            '<span id="dossierBadgeType" class="' . $badge_class . '">' . $delivery . ' ' . $type . '</span>',
            $html
        );

        // Helper for simple id="key"...>value</tag> replacements
        $updates = [
            'dossierHeroRef'    => $ref_no,
            'dossierHeroJob'    => $job_no,
            'dossierHeroType'   => $type,
            'dossierHeroDate'   => $date_issue,
            'specType'          => $type,
            'specDelivery'      => $delivery,
            'specDocTo'         => $doc_to,
            'specToPlace'       => $to_place,
            'specDocFrom'       => $doc_from,
            'specFromPlace'     => $from_place,
            'specDate'          => $date_issue,
            'specFileNo'        => $file_no,
            'specContracts'     => $contracts,
            'routeFromName'     => $doc_from,
            'routeFromPlace'    => 'From Place: ' . $from_place,
            'routeDeliveryPill' => $delivery,
            'routeToName'       => $doc_to,
            'routeToPlace'      => 'To Place: ' . $to_place,
            'briefSubject'      => 'Subject: ' . $subject,
            'briefSubSubject'   => 'Sub-Subject: ' . $sub_subject,
            'briefKeywords'     => $keywords,
        ];

        foreach ($updates as $id => $val) {
            $html = preg_replace(
                '/(<([a-z0-9]+)[^>]*\bid="' . preg_quote($id, '/') . '"[^>]*>).*?(<\/\2>)/s',
                '$1' . str_replace('$', '\$', $val) . '$3',
                $html
            );
        }

        // Replace PDF href, screen link text, and print label if a new PDF was uploaded
        if ($pdf_uploaded) {
            $safe_pdf = htmlspecialchars($pdf_name);
            $html = preg_replace('/href="\.\.\/DBDocs\/[^"]+"/', 'href="../DBDocs/' . $safe_pdf . '"', $html);
            $html = preg_replace('/(<a id="dossierPdfLink"[^>]*>).*?(<\/a>)/s', '$1' . $safe_pdf . '$2', $html);
            $html = preg_replace('/(<span id="dossierPdfPrint"[^>]*>).*?(<\/span>)/s', '$1' . $safe_pdf . ' (Attached with this document)$2', $html);
        }

        file_put_contents($view_file, $html);
    }

    header("Location: view_document.html?updated=1");
    exit;
}

header("Location: view_document.html");
exit;
?>
