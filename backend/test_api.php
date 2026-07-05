<?php
$base = 'http://localhost:8000/api';

function api($method, $url, $data = null, $token = null) {
    $ch = curl_init($url);
    $headers = ['Content-Type: application/json'];
    if ($token) $headers[] = "Authorization: Bearer $token";
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, $method === 'POST');
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method === 'POST' ? null : $method);
    if ($data) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    curl_setopt($ch, CURLOPT_TIMEOUT, 5);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, false);
    $r = curl_exec($ch);
    $c = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $e = curl_error($ch);
    curl_close($ch);
    return ['code' => $c, 'body' => json_decode($r, true), 'error' => $e];
}

echo "=== REGISTER ===\n";
$r = api('POST', "$base/register", ['name'=>'Test','email'=>'test@test.com','password'=>'Password1','password_confirmation'=>'Password1']);
echo "Code: {$r['code']}\n";
echo "Error: {$r['error']}\n";
$token = $r['body']['token'] ?? null;
echo "Token: " . substr($token ?? 'NONE', 0, 20) . "...\n\n";

echo "=== LOGIN ===\n";
$r = api('POST', "$base/login", ['email'=>'test@test.com','password'=>'Password1']);
echo "Code: {$r['code']}\n";
$token = $r['body']['token'] ?? null;
echo "Token: " . substr($token ?? 'NONE', 0, 20) . "...\n\n";

if (!$token) { echo "FAILED\n"; print_r($r['body']); exit; }

echo "=== CREATE NOTE ===\n";
$r = api('POST', "$base/notes", ['title'=>'Test Note','body'=>'Hello','color'=>'#fff'], $token);
echo "Code: {$r['code']}\n";
$noteId = $r['body']['data']['id'] ?? $r['body']['id'] ?? null;
echo "Note ID: " . ($noteId ?? 'NONE') . "\n\n";

echo "=== LIST NOTES ===\n";
$r = api('GET', "$base/notes", null, $token);
echo "Code: {$r['code']}\n\n";

echo "=== CREATE TAG ===\n";
$r = api('POST', "$base/tags", ['name'=>'urgent','color'=>'red'], $token);
echo "Code: {$r['code']}\n";
$tagId = $r['body']['data']['id'] ?? $r['body']['id'] ?? null;
echo "Tag ID: " . ($tagId ?? 'NONE') . "\n\n";

echo "=== ADD COMMENT ===\n";
if ($noteId) {
    $r = api('POST', "$base/comments/$noteId", ['body'=>'Great note!'], $token);
    echo "Code: {$r['code']}\n";
}

echo "\n=== LOGOUT ===\n";
$r = api('POST', "$base/logout", null, $token);
echo "Code: {$r['code']}\n";

echo "\n=== VERIFY LOGOUT (should fail) ===\n";
$r = api('GET', "$base/notes", null, $token);
echo "Code: {$r['code']} (expect 401)\n";
