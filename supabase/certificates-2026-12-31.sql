-- Certificates found in posts on t.me/dreamzone_edu (personal numbers blurred in the images).
update public.students set certificate_image = '/certificates/' || slug || '.jpg'
where certificate_image is null and exam_type = 'IELTS' and slug in (
  'abbosxon-musulmonov',
  'akram-xudoyberdiyev',
  'asila-sharipova',
  'barchinoy-shodiyorova',
  'barno-nuralieva',
  'bexruz-esonov',
  'dilnura-ramazonova',
  'dilshod-mahkamov',
  'eldor-nurillayev',
  'firdavs-mingaliyev',
  'gaybulla-tuychiyev',
  'jamol-eshquvatov',
  'lazizbek-shodiyorov',
  'lola-ashurova',
  'madina-inatova',
  'nazirbek-zokirjonov',
  'nigina-qahhorova',
  'nozima-kozimjonova',
  'ogabek-jumanov',
  'oysuluv-zokirova',
  'safarmurod-bozorov',
  'shahribonu-boymurodova',
  'shaxriyor-urinov',
  'shukrona-abdullayeva',
  'sunnatbek-jalilov',
  'temurbek-xolmaxmatov',
  'yorqinoy-abdirahmonova'
);

-- Remove a repeated skills bracket left after the full scores.
update public.students set story = regexp_replace(story, '^(IELTS band [0-9.]+ [(][^)]*[)][.]) [(][^)]*[)][.]', '\1')
where exam_type = 'IELTS' and story ~ '^IELTS band [0-9.]+ [(][^)]*[)][.] [(]';
