const socket = io();

if (navigator.geolocation) {
    navigator.geolocation.watchPosition(
        (position) => {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            const accuracy = position.coords.accuracy; // in meters

            console.log("Accuracy:", accuracy, "meters");

            socket.emit("send-location", {
                latitude,
                longitude,
                accuracy
            });
        },
        (err) => {
            console.error("Location error:", err);
        },
        {
            enableHighAccuracy: true,   // Use GPS, not Wi-Fi
            timeout: 10000,             // Wait more time for GPS lock
            maximumAge: 0               // Never use cached location
        }
    );
} else {
    alert("Geolocation not supported");
}


const map = L.map("map").setView([0, 0], 15); // India center

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "naveen",
}).addTo(map);

const markers = {};

// Add or update markers
socket.on("location-message", (data) => {
    const { id, latitude, longitude } = data;

    console.log("Location:", id, latitude, longitude);

    if (markers[id]) {
        markers[id].setLatLng([latitude, longitude]);
    } else {
        markers[id] = L.marker([latitude, longitude])
            .addTo(map)
            .bindPopup(`User: ${id}`)
            .openPopup();
    }
});

// Remove marker when user leaves
socket.on("user-disconnected", (id) => {
    console.log("User disconnected:", id);

    if (markers[id]) {
        map.removeLayer(markers[id]);
        delete markers[id];
    }
});
