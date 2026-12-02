<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$dataFile = __DIR__ . '/../data/dispatches.json';
$dispatches = [];
if (file_exists($dataFile)) {
    $raw = file_get_contents($dataFile);
    $dispatches = json_decode($raw, true) ?: [];
}

$maxSeq = 842;
$year = date('Y');
foreach ($dispatches as $d) {
    if (isset($d['dispatch_no']) && preg_match('/D(?:C)?MS-\d{4}-DISP-(\d+)/', $d['dispatch_no'], $matches)) {
        $num = intval($matches[1]);
        if ($num > $maxSeq) {
            $maxSeq = $num;
        }
    }
}
$nextSeq = $maxSeq + 1;
$nextDispatch = sprintf("DCMS-%s-DISP-%04d", $year, $nextSeq);

echo json_encode([
    'status' => 'success',
    'total' => count($dispatches),
    'next_dispatch' => $nextDispatch,
    'next_seq' => $nextSeq,
    'dispatches' => $dispatches
]);
exit;
