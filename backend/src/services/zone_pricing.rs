//! Yaoundé zone-based delivery pricing reference (Carrier backend).
//!
//! Reference pricing by destination zone:
//!   Zone 1 = 1 000 FCFA  Zone 2 = 1 500 FCFA
//!   Zone 3 = 2 000 FCFA  Zone 4 = 2 500 FCFA

/// Pricing information for a Yaoundé delivery zone.
#[derive(Debug, Clone, serde::Serialize)]
pub struct DeliveryZone {
    pub zone: u8,
    pub price_fcfa: i64,
    pub neighborhoods: Vec<&'static str>,
}

static ZONE_1: &[&str] = &[
    "Mokolo", "Cité Verte", "Oyom-Abang", "Bastos", "Nlongkak", "Omnisports",
    "Mballa II", "Nkomkana", "Dragage", "Briqueterie", "Centre administratif",
    "Damas", "Dakar", "Etoug-Ebe", "Carrefour Meec", "Jouvence", "Melen",
    "Messa", "Mini-ferme", "Mendong", "Madagascar", "Mvog-Ada", "Mvog-Atangana",
    "Mvog-Betsi", "Mvolye", "Mvog-Mbi", "Ngoa-Ekele", "Nsimeyong", "Nsam",
    "Obili", "Obobogo", "Olezoa", "Simbock", "Tamtam", "Tsinga", "Mont Fébé",
];

static ZONE_2: &[&str] = &[
    "Ahala", "Anguissa", "Akokndoué", "Barrière", "Biteng", "Carrière",
    "Derrière le camp", "Eleveur", "Entrée BEAC", "Emana", "Ekounou",
    "Ekoundoum", "Ekie", "Emombo", "Essos", "Essomba", "Eloundem", "Fouda",
    "Fougerole", "Hypodrome", "Koweït-City", "Messassi", "Minboman", "Manguier",
    "Nkolbisson", "Ngousso", "Nkolndongo", "Nkolmesseng", "Obam-Ongola",
    "Santa-Barbara", "Tropicana", "Carrefour Papa Toh", "Institut Nkolbisson",
    "Lada", "Nkolbong", "Nomayos", "Nkolmbong", "Tsinga Village", "Olembe",
    "Mvan", "Etoudi", "Etoa-Meki", "Elig-Essono", "Elig-Edzoa", "Tongolo",
];

static ZONE_3: &[&str] = &[
    "Nkozoa", "Nkolzier", "Carrefour Lada", "Mballa", "Nkolnda", "Nkolfoulou",
    "Pont Roger", "Béatitude", "Awae-Escalier", "Nkomo", "Nkoabang", "Odza",
];

static ZONE_4: &[&str] = &[
    "Nyom", "Akak", "Awae", "Ebang", "Nsimalen", "Leboudi", "Mbankomo", "Soa",
    "Mfou", "Lobison", "Nsimalen Aéroport", "Nkometou", "Monti", "Mila",
];

/// All zones with their price and neighborhoods, in price order.
pub fn zones() -> Vec<DeliveryZone> {
    vec![
        DeliveryZone { zone: 1, price_fcfa: 1000, neighborhoods: ZONE_1.to_vec() },
        DeliveryZone { zone: 2, price_fcfa: 1500, neighborhoods: ZONE_2.to_vec() },
        DeliveryZone { zone: 3, price_fcfa: 2000, neighborhoods: ZONE_3.to_vec() },
        DeliveryZone { zone: 4, price_fcfa: 2500, neighborhoods: ZONE_4.to_vec() },
    ]
}