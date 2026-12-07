# Nightly review of http://localhost:3333

Phone width (iPhone 13), 2026-12-07 11:31 UTC. Report only.

## To look at
- WRONG  Home: 503 /api/weather/ayianapa
- LONG  Home: 9.8 screens to the bottom
- WRONG  Explore: 503 /api/weather/ayianapa
- BUSY  Buses: 364 links on one page
- LONG  Bus stop: 9.6 screens to the bottom
- WRONG  Beaches: 503 /api/weather/larnaca
- WRONG  Beaches: 503 /api/weather/protaras
- LONG  Beaches: 8.4 screens to the bottom
- WRONG  Flights: 503 /api/flights/LCA
- LONG  Events: 25.2 screens to the bottom

## Every page

| Page | Status | Load | Screens | Links |
|---|---|---|---|---|
| Home `/` | 200 | 1.1 s | 9.8 | 113 |
| Explore `/explore` | 200 | 1.6 s | 4.5 | 89 |
| Buses `/buses` | 200 | 2.2 s | 6 | 364 |
| Bus stop `/buses/stop/bus-4-7280` | 200 | 3.0 s | 9.6 | 105 |
| Listing (cafe) `/listing/cy-00519` | 200 | 1.2 s | 6.7 | 89 |
| Beaches `/beaches` | 200 | 2.3 s | 8.4 | 100 |
| Stay `/stay` | 200 | 1.5 s | 3.4 | 74 |
| Search `/search?q=protaras` | 200 | 1.3 s | 6 | 66 |
| Pharmacies `/pharmacies-on-duty` | 200 | 1.6 s | 3.6 | 65 |
| Flights `/flights` | 200 | 1.5 s | 4 | 61 |
| Petrol `/petrol` | 200 | 5.0 s | 7 | 90 |
| Events `/explore/events` | 200 | 2.7 s | 25.2 | 211 |
| This weekend `/this-weekend` | 200 | 1.9 s | 3.7 | 61 |
