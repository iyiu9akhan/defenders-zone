// The checkout dropdowns use the BBS/DMP dataset in data/bd-locations.ts,
// while defenders-zone-server validates the Division -> District -> Upazila /
// Thana hierarchy against bangladesh-geo-data. Most names match, but these
// entries are spelled differently (or were renamed), so the server would
// reject an otherwise valid selection (for example BBS "Austagram" is
// "Astagram" on the server).
//
// Keys are "<district>::<upazila>" from the client dataset; values are the
// canonical names the server resolves. Every entry was verified against
// resolveOrderLocation() on the server, and the detected delivery area is
// identical for both spellings.

export const SERVER_LOCATION_ALIASES: Readonly<Record<string, string>> = {
  "Bagerhat::Morelganj": "Morrelganj",
  "Bagerhat::Sharankhola": "Sarankhola",
  "Bandarban::Naikkhongchhari": "Naikhongchhari",
  "Barguna::Taltali": "Taltoli",
  "Barishal::Barishal Sadar (Kotwali)": "Barishal Sadar",
  "Barishal::Gaurnadi": "Gournadi",
  "Barishal::Ujirpur": "Uzirpur",
  "Bogura::Dupchachia": "Dupchanchia",
  "Brahmanbaria::Banchharampur": "Bancharampur",
  "Chapainawabganj::Nachole": "Nachol",
  "Cumilla::Adarsha Sadar": "Cumilla Sadar",
  "Cumilla::Burichang": "Burichong",
  "Cumilla::Chauddagram": "Chowddagram",
  "Cumilla::Manoharganj": "Monohorgonj",
  "Cumilla::Sadar Dakkhin": "Sadar Dakshin",
  "Dhaka::Lalbag": "Lalbagh",
  "Dinajpur::Fulbari": "Phulbari",
  "Dinajpur::Kaharole": "Kaharol",
  "Dinajpur::Nababganj": "Nawabganj",
  "Feni::Fulgazi": "Phulgazi",
  "Feni::Parashuram": "Parshuram",
  "Gaibandha::Fulchhari": "Phulchhari",
  "Gaibandha::Palashbari": "Polashbari",
  "Habiganj::Ajmiriganj": "Azmiriganj",
  "Habiganj::Baniachong": "Baniachang",
  "Habiganj::Shayestaganj": "Shaistaganj",
  "Jamalpur::Madarganj": "Madariganj",
  "Jamalpur::Sarishabari": "Sarisabari",
  "Jashore::Chaugachha": "Chowgacha",
  "Jashore::Jhikargachha": "Jhikargacha",
  "Jashore::Manirampur": "Monirampur",
  "Jhalokati::Kanthalia": "Kathalia",
  "Jhalokati::Nalchhity": "Nalchity",
  "Jhenaidah::Maheshpur": "Moheshpur",
  "Khagrachhari::Lakkhichhari": "Lakshichhari",
  "Kishoreganj::Austagram": "Astagram",
  "Kishoreganj::Bhairab": "Vairab",
  "Kurigram::Nageshwari": "Nageswari",
  "Kurigram::Rajibpur": "Char Rajibpur",
  "Manikganj::Shibalay": "Shivalaya",
  "Munshiganj::Louhajang": "Lohajang",
  "Mymensingh::Dhobaura": "Dhoubaura",
  "Mymensingh::Fulpur": "Phulpur",
  "Naogaon::Badalgachhi": "Badalgachi",
  "Naogaon::Mahadebpur": "Mohadevpur",
  "Narsingdi::Manohardi": "Monohardi",
  "Netrokona::Kalmakanda": "Khalmakanda",
  "Noakhali::Hatiya": "Hatia",
  "Noakhali::Senbag": "Senbagh",
  "Pabna::Chatmohar": "Chatmohor",
  "Panchagarh::Atowari": "Atwari",
  "Panchagarh::Tentulia": "Tetulia",
  "Pirojpur::Kawkhali": "Kaukhali",
  "Pirojpur::Nesarabad (Swarupkathi)": "Nesarabad",
  "Rajshahi::Mohanpur": "Mohonpur",
  "Rangamati::Belaichhari": "Bilaichhari",
  "Rangamati::Jurachhari": "Juraichhari",
  "Rangamati::Kawkhali": "Kaukhali",
  "Rangpur::Pirgachha": "Pirgacha",
  "Satkhira::Ashashuni": "Assasuni",
  "Satkhira::Kaliganj": "Kaliaganj",
  "Sirajganj::Chouhali": "Chauhali",
  "Sirajganj::Kamarkhanda": "Kamarbandha",
  "Sirajganj::Rayganj": "Raiganj",
  "Sunamganj::Chhatak": "Chatak",
  "Sunamganj::Derai": "Dirai",
  "Sunamganj::Dowarabazar": "Dewarabazar",
  "Sunamganj::Shantiganj": "South Sunamganj",
  "Sunamganj::Tahirpur": "Taherpur",
  "Sylhet::Companiganj": "Komponganj",
  "Sylhet::Dakkhin Surma": "Dakshin Surma",
  "Sylhet::Osmaninagar": "Osmani",
  "Tangail::Bhuanpur": "Bhuapur",
  "Thakurgaon::Ranishankail": "Ranisankail",
}

// Translate a client dataset name to the name defenders-zone-server expects.
export function getServerLocationName(
  district: string,
  upazila: string
): string {
  return SERVER_LOCATION_ALIASES[`${district}::${upazila}`] ?? upazila
}
