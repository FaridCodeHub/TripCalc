
async function findRoute() {
    function capitalizeFirstLetter(val) {
        return String(val).charAt(0).toUpperCase() + String(val).slice(1);
    }
    const from = capitalizeFirstLetter(document.getElementById("from").value.trim());
    const to = capitalizeFirstLetter(document.getElementById("to").value.trim());
    const outputBox = document.getElementById("output");
    const map_card = document.getElementById("map");
    const showToast = window.showToast;
    if (!from) {
        showToast("Please enter Origin location", "warning");
        return;
    }
    if(!to){
        showToast("Please enter Destination location", "warning");
        return;
    }

    map_card.classList.add("hidden");
    outputBox.classList.remove("hidden");
    document.getElementById("route").textContent = "Calculating...";
    document.getElementById("distance").textContent = " ";

    const apiKey = "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjdkNzgzYTcxN2ViMTRhMzRiMmZmNWExYTNiYWRmYmE3IiwiaCI6Im11cm11cjY0In0=";
    async function getCoords(place) {
        const url = `https://api.openrouteservice.org/geocode/search?api_key=${apiKey}&text=${encodeURIComponent(place)}&boundary.country=BGD`;

        const res = await fetch(url);
        const data = await res.json();

        if (!data.features || data.features.length === 0) {
            throw new Error(`No results found for ${place}`);
        }

        const [lon, lat] = data.features[0].geometry.coordinates;
        return [lon, lat];
    }
// Initialize map only once
    let map;
    function initMap(lat = 23.8103, lon = 90.4125, zoom = 10) {
        if (!map) {
            map = L.map("map").setView([lat, lon], zoom);
            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                attribution: '&copy; <img src=\"https://upload.wikimedia.org/wikipedia/commons/f/f9/Flag_of_Bangladesh.svg\" width=\"20\" /> Farid | Apurbo | Siam',
            }).addTo(map);
        } else {
            map.setView([lat, lon], zoom);
        }
    }

// Add marker with pin icon
    function addMarker(lat, lon, label, color = "blue") {
        const icon = L.icon({
            iconUrl:
                color === "red"
                    ? "https://cdn-icons-png.flaticon.com/512/684/684908.png"
                    : "https://cdn-icons-png.flaticon.com/512/252/252025.png",
            iconSize: [30, 30],
            iconAnchor: [15, 30],
            popupAnchor: [0, -30],
        });

        const marker = L.marker([lat, lon], { icon }).addTo(map);
        marker.bindPopup(`<b>${label}</b><br>${lat.toFixed(5)}, ${lon.toFixed(5)}`);
        marker.bindTooltip(label,{ permanent: true, direction: "top", offset: [0, -10] })
        return marker;
    }


    try {
        const [fromLon, fromLat] = await getCoords(from);
        const [toLon, toLat] = await getCoords(to);
        document.getElementById("originGeo").textContent =
            `${from}: [${fromLat.toFixed(5)}, ${fromLon.toFixed(5)}]`;

        document.getElementById("destinationGeo").textContent =
            `${to}: [${toLat.toFixed(5)}, ${toLon.toFixed(5)}]`;

        // Calculate route via OpenRouteService API
        const routeRes = await fetch(
            `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${apiKey}&start=${fromLon},${fromLat}&end=${toLon},${toLat}`
        );
        const routeData = await routeRes.json();

        const distanceKm = (
            routeData.features[0].properties.summary.distance / 1000
        ).toFixed(2);
        const durationMin = Math.round(
            routeData.features[0].properties.summary.duration / 60
        );

        document.getElementById("route").textContent = `${from} ➜ ${to}`;
        document.getElementById(
            "distance"
        ).innerHTML = `🚗 Distance: ${distanceKm} km<br>⏱️ Duration: ${durationMin} min`;

        map_card.classList.remove("hidden");
        map_card.classList.add("map_bg");
        initMap(fromLat, fromLon, 12);
        const fromMarker = addMarker(fromLat, fromLon, `🚩 ${from}`, "red");
        const toMarker = addMarker(toLat, toLon, `🏁 ${to}`, "blue");

// Draw route line
        const routeCoords = routeData.features[0].geometry.coordinates.map(c => [c[1], c[0]]);
        const routeLine = L.polyline(routeCoords, { color: "green", weight: 4 }).addTo(map);

// Fit map to route
        map.fitBounds(routeLine.getBounds());

    } catch (err) {

        console.error(err);
    }

}
