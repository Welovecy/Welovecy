# Nightly review of http://localhost:3333

Phone width (iPhone 13), 2026-12-17 13:58 UTC. Report only.

## To look at
- WRONG  Home: 503 /api/weather/ayianapa
- WRONG  Explore: 503 /api/weather/ayianapa
- EMPTY  Buses: 1 blank section(s)
- BUSY  Buses: 378 links on one page
- LONG  Bus stop: 9.8 screens to the bottom
- STUCK  Listing (cafe): still loading after 4 seconds: Leaving by bus
- STUCK  Listing (cafe): still loading after 4 seconds: The way back
- EMPTY  Listing (cafe): 1 blank section(s)
- WRONG  Beaches: 503 /api/weather/larnaca
- WRONG  Beaches: 503 /api/weather/protaras
- LONG  Beaches: 8.5 screens to the bottom
- WRONG  Flights: 503 /api/flights/LCA
- LONG  Events: 24.6 screens to the bottom

## Every page

| Page | Status | Load | Screens | Links |
|---|---|---|---|---|
| Home `/` | 200 | 0.5 s | 6.4 | 121 |
| Explore `/explore` | 200 | 0.3 s | 5.4 | 103 |
| Buses `/buses` | 200 | 0.2 s | 3.4 | 378 |
| Bus stop `/buses/stop/bus-4-7280` | 200 | 0.5 s | 9.8 | 119 |
| Listing (cafe) `/listing/cy-00519` | 200 | 0.3 s | 5.9 | 100 |
| Beaches `/beaches` | 200 | 0.3 s | 8.5 | 112 |
| Stay `/stay` | 200 | 0.2 s | 3.5 | 86 |
| Search `/search?q=protaras` | 200 | 0.2 s | 6.2 | 77 |
| Pharmacies `/pharmacies-on-duty` | 200 | 0.2 s | 3.4 | 77 |
| Flights `/flights` | 200 | 0.2 s | 4.2 | 74 |
| Petrol `/petrol` | 200 | 0.3 s | 6.8 | 102 |
| Events `/explore/events` | 200 | 0.4 s | 24.6 | 217 |
| This weekend `/this-weekend` | 200 | 0.3 s | 3.7 | 73 |
