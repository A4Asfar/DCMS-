<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$dataFile = __DIR__ . '/../data/dispatches.json';
$dispatches = [];
if (file_exists($dataFile)) {
    $raw = file_get_contents($dataFile);
    $dispatches = json_decode($raw, true) ?: [];
}

$maxSeq = 100; // Dispatch numbers continue from here
foreach ($dispatches as $d) {
    if (ctype_digit((string) ($d['dispatch_no'] ?? ''))) {
        $num = intval($d['dispatch_no']);
        if ($num > $maxSeq) {
            $maxSeq = $num;
        }
    }
}
$nextSeq = $maxSeq + 1;
$nextDispatch = (string) $nextSeq;

echo json_encode([
    'status' => 'success',
    'total' => count($dispatches),
    'next_dispatch' => $nextDispatch,
    'next_seq' => $nextSeq,
    'dispatches' => $dispatches
]);
exit;
