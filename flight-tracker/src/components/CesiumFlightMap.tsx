'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import * as Cesium from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';
import { FlightData } from '@/types/flight';
import AircraftInfoPopup from './AircraftInfoPopup';

interface CesiumFlightMapProps {
  flight?: FlightData | null;
  flights?: FlightData[];
  centerOnFlight?: boolean;
}

// Set Cesium Base URL for assets
if (typeof window !== 'undefined') {
  (window as unknown as { CESIUM_BASE_URL: string }).CESIUM_BASE_URL = '/cesium/';
}

// Initialize Cesium ion token
Cesium.Ion.defaultAccessToken = process.env.NEXT_PUBLIC_CESIUM_TOKEN || '';

export default function CesiumFlightMap({ flight, flights = [], centerOnFlight = true }: CesiumFlightMapProps) {
  const cesiumContainer = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<Cesium.Viewer | null>(null);
  const entityMapRef = useRef<Map<string, Cesium.Entity>>(new Map());
  const [selectedFlight, setSelectedFlight] = useState<FlightData | null>(null);
  const [showPopup, setShowPopup] = useState(false);
  const [cesiumLoaded, setCesiumLoaded] = useState(false);

  // Initialize Cesium Viewer
  useEffect(() => {
    if (!cesiumContainer.current || viewerRef.current) return;

    let viewer: Cesium.Viewer | null = null;

    try {
      viewer = new Cesium.Viewer(cesiumContainer.current, {
        terrain: Cesium.Terrain.fromWorldTerrain(),
        baseLayerPicker: true,
        geocoder: true,
        homeButton: true,
        sceneModePicker: true,
        navigationHelpButton: false,
        animation: false,
        timeline: false,
        fullscreenButton: false,
        vrButton: false,
        sceneMode: Cesium.SceneMode.SCENE3D,
        shadows: true,
        terrainShadows: Cesium.ShadowMode.ENABLED,
      });

      viewer.scene.globe.enableLighting = true;
      
      Cesium.createOsmBuildingsAsync().then((osmBuildings) => {
        if (viewer && !viewer.isDestroyed()) {
          viewer.scene.primitives.add(osmBuildings);
        }
      }).catch(() => {});

      const creditContainer = viewer.cesiumWidget.creditContainer as HTMLElement;
      if (creditContainer) creditContainer.style.display = 'none';

      viewerRef.current = viewer;
      
      // Click handler
      const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
      handler.setInputAction((click: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
        const pickedObject = viewer!.scene.pick(click.position);
        if (Cesium.defined(pickedObject) && pickedObject.id instanceof Cesium.Entity) {
          const entity = pickedObject.id as Cesium.Entity;
          const flightData = entity.properties?.getValue(Cesium.JulianDate.now())?.flightData as FlightData | undefined;
          if (flightData) {
            setSelectedFlight(flightData);
            setShowPopup(true);
          }
        } else {
          setShowPopup(false);
        }
      }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

      requestAnimationFrame(() => setCesiumLoaded(true));

    } catch (error) {
      console.error('Failed to initialize Cesium:', error);
    }

    return () => {
      if (viewer && !viewer.isDestroyed()) viewer.destroy();
      viewerRef.current = null;
    };
  }, []);

  // Update or create aircraft entities
  const updateAircraftEntities = useCallback(() => {
    if (!viewerRef.current || !cesiumLoaded) return;

    const viewer = viewerRef.current;
    const currentFlights = flight ? [flight] : flights;
    const activeIcaos = new Set(currentFlights.map(f => f.icao24));

    // Remove old entities
    for (const [icao, entity] of entityMapRef.current.entries()) {
      if (!activeIcaos.has(icao)) {
        viewer.entities.remove(entity);
        entityMapRef.current.delete(icao);
      }
    }

    // Update/Create entities
    currentFlights.forEach(f => {
      if (!f.latitude || !f.longitude) return;

      const position = Cesium.Cartesian3.fromDegrees(f.longitude, f.latitude, f.baroAltitude ?? 10000);
      const heading = Cesium.Math.toRadians(f.trueTrack ?? 0);
      const orientation = Cesium.Transforms.headingPitchRollQuaternion(
        position,
        new Cesium.HeadingPitchRoll(heading, 0, 0)
      );

      let entity = entityMapRef.current.get(f.icao24);

      if (entity) {
        entity.position = new Cesium.ConstantPositionProperty(position);
        entity.orientation = new Cesium.ConstantProperty(orientation);
        if (entity.properties && entity.properties.hasProperty('flightData')) {
          entity.properties.removeProperty('flightData');
        }
        entity.properties?.addProperty('flightData', f);
      } else {
        entity = viewer.entities.add({
          name: f.callsign || f.icao24,
          position: position,
          orientation: orientation,
          model: {
            uri: 'https://raw.githubusercontent.com/CesiumJS/cesium/main/Apps/SampleData/models/CesiumAir/Cesium_Air.glb',
            scale: 20,
            minimumPixelSize: 64,
            maximumScale: 500,
          },
          label: {
            text: f.callsign || f.icao24,
            font: '14px sans-serif',
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 2,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            pixelOffset: new Cesium.Cartesian2(0, -25),
            showBackground: true,
            backgroundColor: Cesium.Color.fromCssColorString('rgba(0,0,0,0.7)'),
            backgroundPadding: new Cesium.Cartesian2(8, 4),
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 1000000),
          },
          properties: new Cesium.PropertyBag({
            flightData: f,
          }),
        });
        entityMapRef.current.set(f.icao24, entity);
      }
    });

    // Camera handling
    if (centerOnFlight && flight?.latitude && flight?.longitude) {
      const position = Cesium.Cartesian3.fromDegrees(
        flight.longitude,
        flight.latitude - 0.5,
        (flight.baroAltitude ?? 10000) + 50000
      );
      
      viewer.camera.flyTo({
        destination: position,
        orientation: {
          heading: 0,
          pitch: Cesium.Math.toRadians(-45),
          roll: 0,
        },
        duration: 2,
      });
    }
  }, [flight, flights, cesiumLoaded, centerOnFlight]);

  useEffect(() => {
    updateAircraftEntities();
  }, [updateAircraftEntities]);

  if (!flight || !flight.latitude || !flight.longitude) {
    if (flights.length > 0) {
      // General map view with multiple flights - don't show error
    } else {
      return (
        <div className="h-[600px] w-full rounded-xl overflow-hidden border border-gray-700 bg-black flex items-center justify-center">
          <p className="text-gray-400">No position data available</p>
        </div>
      );
    }
  }

  const currentDisplayFlight = selectedFlight || flight;

  return (
    <div className="relative w-full h-[600px] rounded-xl overflow-hidden border border-gray-700 shadow-2xl">
      {/* Cesium Container */}
      <div 
        ref={cesiumContainer} 
        className="w-full h-full bg-black"
      />

      {/* Popup Overlay */}
      {showPopup && currentDisplayFlight && (
        <AircraftInfoPopup
          flight={currentDisplayFlight}
          onClose={() => setShowPopup(false)}
        />
      )}

      {/* Controls */}
      {currentDisplayFlight && (
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          {/* Altitude indicator */}
          {currentDisplayFlight.baroAltitude !== null && (
            <div className="bg-black/70 backdrop-blur-sm border border-gray-700 rounded-lg px-3 py-2 text-xs text-white">
              <div className="font-semibold text-sky-400">Altitude</div>
              <div>{Math.round(currentDisplayFlight.baroAltitude).toLocaleString()} ft</div>
            </div>
          )}

          {/* View Controls */}
          <button
            onClick={() => {
              if (viewerRef.current && currentDisplayFlight.latitude && currentDisplayFlight.longitude) {
                const altitude = currentDisplayFlight.baroAltitude ?? 10000;
                viewerRef.current.camera.flyTo({
                  destination: Cesium.Cartesian3.fromDegrees(
                    currentDisplayFlight.longitude,
                    currentDisplayFlight.latitude - 1,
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
      )}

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
