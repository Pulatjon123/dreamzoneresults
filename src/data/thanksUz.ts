import { fingerprint } from '@/lib/fingerprint';

/**
 * Uzbek translations of testimonials that the student wrote in English, or partly in English:
 * id → [fingerprint of the original, translation]. After an edit in the admin panel the new text is shown instead.
 */
const UZ: Record<string, readonly [string, string]> = {
  // Azamat Mamadaliyev
  '6d5a4847-9ab0-4952-9da4-e35ba0896562': ['1fdjm91', "Assalomu alaykum ustoz. Natijalarimni oldim. Sizga katta rahmat"],
  // Barchinoy Shodiyorova
  '37673833-068a-4833-b568-ac7fbb2120d6': ['17jg54l', "Natija bundan yaxshiroq bo'lishi kerak edi. Lekin baribir mehnatingiz va fidoyiligingiz uchun katta rahmat. Alloh barchangizdan rozi bo'lsin"],
  // Toʻlaganova Dilfuza
  'e57b1a6e-2260-4688-a315-b4abb8d83fa7': ['ftwyyj', "Sizga katta rahmat"],
  // Asal Tuxtamurodova
  '7dded30a-3651-4a67-a0f5-6cd42109c0a4': ['qseqnp', "Assalomu alaykum ustoz. Biz uchun qilgan mehnatingizga katta rahmat. Shohsanam ustozning reading darslari men uchun haqiqiy burilish bo'ldi. Shu bilan birga, Po'lat ustozning writing va Sumbula ustozning speaking darslari ham menga juda foydali bo'ldi."],
  // Muxlisa Xolbozorova
  '0b4b1916-564f-4327-9eec-2eeace2bcad7': ['1gx8qin', "Assalomu alaykum ustoz. Natijam chiqibdi. Rahmat kattakon, bu natijaga erishishimda sizning ham hissangiz katta. Elementarydan Dream Group 4gacha ancha yordam bergansiz. Siz men uchratgan eng yaxshi ustozsiz. Sizning o'quvchingiz ekanimdan faxrlanaman"],
  // Shaxnoza Qurbonova
  'd8a28aac-5892-4565-a8c0-902770288707': ['q2a7cl', "Natijam chiqipti, lekin 6.5. Shunaqa bo'lsayam hammasi uchun rahmat aytmoqchiman. Siz bizga ajoyib tarzda dars berdingiz, sizdek ustozni umuman uchratmaganman. O'quvchilaringiz uchun doim hamma narsaga tayyorsiz, hatto qimmatli vaqtingizdan kechishga to'g'ri kelsa ham. Sizga ayta oladigan yagona so'zim — \"Rahmat\". Alloh ilmingizni yanada ziyoda qilsin. Yana bir bor rahmat)"],
  // Marufbek Toshmurodov
  '2db2445e-f75e-4330-9945-0f7bc88a1367': ['tjqttg', "Natija chiqibdi. Hammasi uchun rahmat ustoz. Ayniqsa, dunyoqarashimni kengaytirganingiz uchun"],
  // Jamila Nafasova
  '25af1dd5-cfbd-48ec-90d2-60a3c15f22da': ['t0q7l5', "Assalomu alaykum ustoz, natijam chiqibdi. Menga bergan bilimlaringiz uchun katta rahmat. Noldan boshlab shu vaqtgacha faqat sizdan o'rganib shu natijaga chiqdim, raxmat kattakon ustoz"],
  // Madina Jumayeva
  '176c099e-c0a5-49d9-ae74-74023a8281a2': ['1gbncir', "Ustoz natijam chiqdi. Bergan bilimlariz uchun rahmat. Sizning o'quvchingiz ekanimdan faxrlanaman. Hammasi uchun rahmat"],
  // Gulnoza Ernaqulova
  'ebee3d35-f6ff-4909-ba4c-46e015309f1c': ['31ggmc', "Assalomu alaykum ustoz, yaxshimisiz. Examga kirdim, natijam chiqdi. Rahmat ustoz sizga, bergan bilimlaringiz uchun rozi bo'ling. Natijam mukammal emasligini bilaman, lekin qo'llab-quvvatlaganingiz va ruhlantirganingiz uchun minnatdorman. Bu men uchun juda muhim, rivojlanishim uchun qilgan hamma yordamingizga rahmat"],
};

export function uzbekFor(id: string, original: string | null): string | null {
  const row = UZ[id];
  return row && original && fingerprint(original) === row[0] ? row[1] : null;
}
