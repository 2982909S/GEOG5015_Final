/**
 * GEOG5015 Summative Assessment
 * Topic: Global Interactive Urban Mapping
 * Features: Proportional Symbols, Dynamic Labels, Hover Statistics, Click-to-Fly, Popups, Legend
 */

mapboxgl.accessToken = 'pk.eyJ1IjoibGVlY2hpaWlyYWJiaXQiLCJhIjoiY21rY21uaWxlMDJqMDNrc2NjdnY5ZHp3cCJ9.BD21osiOOPkUxPcyuVF_QQ';

// Initialize map with a professional projection
const map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/light-v11', 
    center: [10, 20],
    zoom: 1.5,
    projection: 'naturalEarth' // High-level cartographic choice
});

// Add Navigation Control (Feature 1: Navigation UI)
map.addControl(new mapboxgl.NavigationControl(), 'top-left');

map.on('load', () => {
    // Add Tileset Source
    map.addSource('cities-source', {
        type: 'vector',
        url: 'mapbox://leechiiirabbit.3i93dj5n'
    });

    /**
     * Feature 2: Proportional Circle Symbols
     * Logic: Use 'interpolate' for both size and color based on 'population'
     */
    map.addLayer({
        id: 'cities-layer',
        type: 'circle',
        source: 'cities-source',
        'source-layer': 'major_cities-6b17hl',
        paint: {
            // Circle radius expands as user zooms in or population increases
            'circle-radius': [
                'interpolate', ['linear'], ['zoom'],
                2, ['interpolate', ['linear'], ['get', 'population'], 1000000, 2, 20000000, 10],
                10, ['interpolate', ['linear'], ['get', 'population'], 1000000, 10, 20000000, 50]
            ],
            // Color ramp from cool to warm (Feature 3: Data-driven styling)
            'circle-color': [
                'interpolate', ['linear'], ['get', 'population'],
                1000000, '#2DC4B2',
                5000000, '#F1F075',
                20000000, '#E55E5E'
            ],
            'circle-opacity': 0.8,
            'circle-stroke-width': 1.5,
            'circle-stroke-color': '#fff'
        }
    });

    /**
     * Feature 4: Dynamic Labels
     * Logic: Labels only appear when zoomed in to maintain visual hierarchy
     */
    map.addLayer({
        id: 'cities-labels',
        type: 'symbol',
        source: 'cities-source',
        'source-layer': 'major_cities-6b17hl',
        layout: {
            'text-field': ['get', 'city_ascii'],
            'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
            'text-size': ['interpolate', ['linear'], ['zoom'], 3, 0, 5, 12, 10, 20],
            'text-offset': [0, 1.5],
            'text-anchor': 'top'
        },
        paint: {
            'text-color': '#333',
            'text-halo-color': '#fff',
            'text-halo-width': 2
        }
    });

    /**
     * Feature 5: Hover Interaction (Information Window)
     * Updates the top-right overlay with live data
     */
    map.on('mousemove', 'cities-layer', (e) => {
        if (e.features.length > 0) {
            const props = e.features[0].properties;
            const popFormatted = Number(props.population).toLocaleString();
            
            document.getElementById('pd').innerHTML = `
                <h3>${props.city_ascii}</h3>
                <p>Country: <strong>${props.country || 'N/A'}</strong></p>
                <p>Population: <strong>${popFormatted}</strong></p>
                <p class="map-source">Visualized based on global urban metrics.</p>
            `;
            map.getCanvas().style.cursor = 'pointer';
        }
    });

    map.on('mouseleave', 'cities-layer', () => {
        document.getElementById('pd').innerHTML = '<p>Hover over a city to discover population dynamics and city status.</p>';
        map.getCanvas().style.cursor = '';
    });

    /**
     * Feature 6: Click-to-Zoom & Popup
     * Provides a smooth transition (FlyTo) and detailed pop-up
     */
    map.on('click', 'cities-layer', (e) => {
        const coords = e.features[0].geometry.coordinates.slice();
        const cityName = e.features[0].properties.city_ascii;

        map.flyTo({
            center: coords,
            zoom: 6,
            essential: true
        });

        new mapboxgl.Popup({ offset: 15 })
            .setLngLat(coords)
            .setHTML(`<strong>${cityName}</strong><br>Coordinate: ${coords[1].toFixed(2)}N, ${coords[0].toFixed(2)}E`)
            .addTo(map);
      
    });
});