'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import * as Cesium from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';
import { FlightData } from '@/types/flight';
import AircraftInfoPopup from './AircraftInfoPopup';

interface CesiumFlightMapProps {
  flight: FlightData;
}

// Initialize Cesium ion token (free at cesium.com/ion)
// Using default Cesium without token for now - will show lower resolution
Cesium.Ion.defaultAccessToken = process.env.NEXT_PUBLIC_CESIUM_TOKEN || '';

export default function CesiumFlightMap({ flight }: CesiumFlightMapProps) {
  const cesiumContainer = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<Cesium.Viewer | null>(null);
  const entityRef = useRef<Cesium.Entity | null>(null);
  const [showPopup, setShowPopup] = useState(false);
  const [cesiumLoaded, setCesiumLoaded] = useState(false);

  // Initialize Cesium Viewer
  useEffect(() => {
    if (!cesiumContainer.current || viewerRef.current) return;

    try {
      // Create Cesium Viewer with 3D globe
      const viewer = new Cesium.Viewer(cesiumContainer.current, {
        terrain: Cesium.Terrain.fromWorldTerrain(),
        baseLayerPicker: true,
        geocoder: true,
        homeButton: true,
        sceneModePicker: true,
        navigationHelpButton: true,
        animation: false,
        timeline: false,
        fullscreenButton: false,
        vrButton: false,
        // Start in 3D mode
        sceneMode: Cesium.SceneMode.SCENE3D,
        // Enable shadows for realistic lighting
        shadows: true,
        // Enable terrain shadows
        terrainShadows: Cesium.ShadowMode.ENABLED,
      });

      // Enable lighting based on sun position
      viewer.scene.globe.enableLighting = true;
      
      // Add 3D buildings (OSM buildings if available)
      try {
        Cesium.createOsmBuildingsAsync().then((osmBuildings) => {
          viewer.scene.primitives.add(osmBuildings);
        });
      } catch {
        // OSM buildings may not be available without token
      }

      // Hide the credit container for cleaner UI
      const creditContainer = viewer.cesiumWidget.creditContainer as HTMLElement;
      if (creditContainer) {
        creditContainer.style.display = 'none';
      }

      viewerRef.current = viewer;
      setCesiumLoaded(true);

      return () => {
        viewer.destroy();
        viewerRef.current = null;
      };
    } catch (error) {
      console.error('Failed to initialize Cesium:', error);
    }
  }, []);

  // Update or create aircraft entity
  const updateAircraftEntity = useCallback(() => {
    if (!viewerRef.current || !flight.latitude || !flight.longitude) return;

    const viewer = viewerRef.current;
    const longitude = flight.longitude;
    const latitude = flight.latitude;
    // Convert altitude from meters to proper height above ellipsoid
    // If baroAltitude is null, place slightly above terrain
    const altitude = flight.baroAltitude ?? 10000; // Default 10km if unknown
    const heading = flight.trueTrack ?? 0;

    // Convert heading to radians for Cesium (Cesium uses radians, 0 is north, clockwise)
    const headingRadians = Cesium.Math.toRadians(heading);

    // Create aircraft position
    const position = Cesium.Cartesian3.fromDegrees(longitude, latitude, altitude);

    if (entityRef.current) {
      // Update existing entity
      entityRef.current.position = new Cesium.ConstantPositionProperty(position);
      
      // Update orientation based on heading
      const orientation = Cesium.Transforms.headingPitchRollQuaternion(
        position,
        new Cesium.HeadingPitchRoll(
          headingRadians,
          0, // pitch
          0  // roll
        )
      );
      entityRef.current.orientation = new Cesium.ConstantProperty(orientation);
    } else {
      // Create new aircraft entity
      entityRef.current = viewer.entities.add({
        name: flight.callsign || flight.icao24,
        position: position,
        orientation: Cesium.Transforms.headingPitchRollQuaternion(
          position,
          new Cesium.HeadingPitchRoll(headingRadians, 0, 0)
        ),
        // 3D Model - using a simple cone as aircraft representation
        // In production, you'd use a real 3D aircraft model (glTF/GLB)
        model: {
          uri: '/models/aircraft.glb', // Fallback to primitive if not available
          scale: 1000, // Scale appropriately
          minimumPixelSize: 32,
          maximumScale: 20000,
        },
        // Fallback: use a 3D box as aircraft representation
        box: {
          dimensions: new Cesium.Cartesian3(2000, 1000, 500),
          material: new Cesium.ColorMaterialProperty(
            flight.onGround 
              ? Cesium.Color.ORANGE 
              : altitude > 30000 
                ? Cesium.Color.fromCssColorString('#818cf8')
                : altitude > 15000
                  ? Cesium.Color.fromCssColorString('#38bdf8')
                  : Cesium.Color.fromCssColorString('#0ea5e9')
          ),
          outline: true,
          outlineColor: Cesium.Color.WHITE,
          outlineWidth: 2,
        },
        // Add a point for visibility at distance
        point: {
          pixelSize: 10,
          color: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 2,
          scaleByDistance: new Cesium.NearFarScalar(1.5e2, 2.0, 1.5e7, 0.5),
        },
        // Label showing callsign
        label: {
          text: flight.callsign || flight.icao24,
          font: '14px sans-serif',
          fillColor: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          pixelOffset: new Cesium.Cartesian2(0, -20),
          showBackground: true,
          backgroundColor: Cesium.Color.fromCssColorString('rgba(0,0,0,0.7)'),
          backgroundPadding: new Cesium.Cartesian2(8, 4),
        },
        // Metadata for click handler
        properties: {
          flightData: flight,
        },
      });

      // Click handler for the entity
      const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
      handler.setInputAction((click: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
        const pickedObject = viewer.scene.pick(click.position);
        if (Cesium.defined(pickedObject) && pickedObject.id === entityRef.current) {
          setShowPopup(true);
        }
      }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

      // Fly to aircraft on first load
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(
          longitude,
          latitude - 0.5, // Offset to show aircraft better
          altitude + 50000 // Camera above aircraft
        ),
        orientation: {
          heading: 0,
          pitch: Cesium.Math.toRadians(-45),
          roll: 0,
        },
        duration: 2,
      });
    }
  }, [flight]);

  // Update entity when flight data changes
  useEffect(() => {
    if (cesiumLoaded) {
      updateAircraftEntity();
    }
  }, [flight, cesiumLoaded, updateAircraftEntity]);

  // Auto-track aircraft (follow mode)
  useEffect(() => {
    if (!viewerRef.current || !entityRef.current || !flight.latitude || !flight.longitude) return;

    const viewer = viewerRef.current;
    const longitude = flight.longitude!;
    const latitude = flight.latitude!;
    const altitude = flight.baroAltitude ?? 10000;

    // Smooth camera follow
    const offset = new Cesium.Cartesian3(0, -50000, 30000); // Behind and above
    viewer.camera.lookAt(
      Cesium.Cartesian3.fromDegrees(longitude, latitude, altitude),
      offset
    );
  }, [flight]);

  if (!flight.latitude || !flight.longitude) {
    return (
      <div className="h-[600px] w-full rounded-xl overflow-hidden border border-gray-700 bg-black flex items-center justify-center">
        <p className="text-gray-400">No position data available for this aircraft</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[600px] rounded-xl overflow-hidden border border-gray-700 shadow-2xl">
      {/* Cesium Container */}
      <div 
        ref={cesiumContainer} 
        className="w-full h-full"
        style={{ background: '#000' }}
      />

      {/* Popup Overlay */}
      {showPopup && (
        <AircraftInfoPopup
          flight={flight}
          onClose={() => setShowPopup(false)}
        />
      )}

      {/* Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        {/* Altitude indicator */}
        {flight.baroAltitude !== null && (
          <div className="bg-black/70 backdrop-blur-sm border border-gray-700 rounded-lg px-3 py-2 text-xs text-white">
            <div className="font-semibold text-sky-400">Altitude</div>
            <div>{Math.round(flight.baroAltitude).toLocaleString()} ft</div>
          </div>
        )}

        {/* View Controls */}
        <button
          onClick={() => {
            if (viewerRef.current && flight.latitude && flight.longitude) {
              const altitude = flight.baroAltitude ?? 10000;
              viewerRef.current.camera.flyTo({
                destination: Cesium.Cartesian3.fromDegrees(
                  flight.longitude,
                  flight.latitude - 1,
                  altitude + 100000
                ),
                orientation: {
                  heading: Cesium.Math.toRadians(0),
                  pitch: Cesium.Math.toRadians(-60),
                  roll: 0,
                },
              });
            }
          }}
          className="bg-black/70 backdrop-blur-sm border border-gray-700 rounded-lg px-3 py-2 text-xs text-white hover:bg-black/90 transition-colors"
        >
          Reset View
        </button>

        <button
          onClick={() => setShowPopup(true)}
          className="bg-sky-600/90 backdrop-blur-sm border border-sky-500/50 rounded-lg px-3 py-2 text-xs text-white hover:bg-sky-600 transition-colors"
        >
          Aircraft Info
        </button>
      </div>

      {/* Cesium Credit - show minimal */}
      <div className="absolute bottom-2 left-2 text-[10px] text-gray-400">
        3D Globe by CesiumJS | Terrain: Cesium World Terrain
      </div>

      {/* Loading indicator */}
      {!cesiumLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-black">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-gray-400 text-sm">Loading 3D Globe...</p>
          </div>
        </div>
      )}
    </div>
  );
}
