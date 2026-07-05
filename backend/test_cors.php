<?php
$url = 'http://localhost:8000/api/register';
$data = json_encode(['name'=>'Test2','email'=>'t2@t.com','password'=>'Password1','password_confirmation'=>'Password1']);

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json',
    'Origin: http://localhost:3000',
]);
curl_setopt($ch, CURLOPT_TIMEOUT, 5);
$r = curl_exec($ch);
$c = curl_getinfo($ch, CURLINFO_HTTP_CODE);
echo "Code: $c\n";
echo "Body: " . substr($r, 0, 200) . "\n";
