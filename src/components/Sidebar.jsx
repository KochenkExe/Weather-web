
export default function Sidebar({ 
    isOpen, 
    onClose, 
    savedLocations, 
    activeLocation, 
    onSelectSavedLocation, 
    onRemoveSavedLocation 
}) {
    return (
        <aside id="sidebar" className={`sidebar ${isOpen ? 'open' : ''}`}>
            <div className="sidebar-header">
                <h2>SAVED LOCATIONS</h2>
                <button 
                    id="close-sidebar" 
                    className="brutal-btn mini-btn" 
                    onClick={onClose}
                    aria-label="Close Sidebar"
                >
                    ✕
                </button>
            </div>
            <div id="saved-locations-list" className="saved-locations-list">
                {savedLocations.length === 0 ? (
                    <p className="empty-state">
                        No locations saved yet. Search for a city and click the star button to save it!
                    </p>
                ) : (
                    savedLocations.map((loc) => {
                        const isActive = activeLocation && 
                            Math.abs(activeLocation.lat - loc.lat) < 0.01 && 
                            Math.abs(activeLocation.lon - loc.lon) < 0.01;

                        return (
                            <div 
                                key={`${loc.lat}-${loc.lon}`} 
                                className={`saved-location-card ${isActive ? 'active-location' : ''}`}
                                onClick={() => onSelectSavedLocation(loc.lat, loc.lon, loc.name)}
                            >
                                <div className="saved-loc-info">
                                    <div className="saved-loc-name">{loc.name.split(',')[0]}</div>
                                    <div className="saved-loc-coords">
                                        {loc.lat.toFixed(2)}°, {loc.lon.toFixed(2)}°
                                    </div>
                                </div>
                                <div className="saved-loc-actions" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                    {loc.temp !== undefined && (
                                        <div className="saved-loc-temp">{Math.round(loc.temp)}°</div>
                                    )}
                                    <button 
                                        className="delete-loc-btn" 
                                        onClick={(e) => {
                                            e.stopPropagation(); // Prevent loading location when delete is clicked
                                            onRemoveSavedLocation(loc.lat, loc.lon);
                                        }}
                                        title="Delete Location"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </aside>
    );
}
