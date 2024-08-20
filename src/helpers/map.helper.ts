import { Region } from "react-native-maps";


export class MapHelper {
    private static MAX_ZOOM_LEVEL = 20;
    private static MIN_ZOOM_LEVEL = 5;

    public static getLatLongDelta = (zoom: number, latitude: number): number[] => {
        const LONGITUDE_DELTA = Math.exp(Math.log(360) - zoom * Math.LN2);
        const ONE_LATITUDE_DEGREE_IN_METERS = 111.32 * 1000;
        const accurateRegion =
            LONGITUDE_DELTA *
            (ONE_LATITUDE_DEGREE_IN_METERS * Math.cos(latitude * (Math.PI / 180)));
        const LATITUDE_DELTA = accurateRegion / ONE_LATITUDE_DEGREE_IN_METERS;

        return [LONGITUDE_DELTA, LATITUDE_DELTA];
    };

    public static calcCurrentZoomLevel = (longitudeDelta: number) => Math.round(
        Math.log(360 / longitudeDelta) / Math.LN2
    );

    public static handleZoom = (selectedRegion: Region, isZoomIn = false): Region => {
        let currentZoomLevel = MapHelper.calcCurrentZoomLevel(selectedRegion.longitudeDelta);
        // if zoomlevel set to max value and user click on minus icon, first decrement the level before checking threshold value
        if (!isZoomIn && currentZoomLevel === this.MAX_ZOOM_LEVEL) {
            currentZoomLevel -= 1;
        }
        // if zoomlevel set to min value and user click on plus icon, first increment the level before checking threshold value
        else if (isZoomIn && currentZoomLevel === this.MIN_ZOOM_LEVEL) {
            currentZoomLevel += 1;
        }
        if (
            currentZoomLevel >= this.MAX_ZOOM_LEVEL ||
            currentZoomLevel <= this.MIN_ZOOM_LEVEL
        ) {
            return selectedRegion;
        }

        currentZoomLevel = isZoomIn ? currentZoomLevel + 1 : currentZoomLevel - 1;
        const zoomedInRegion: Region = {
            ...selectedRegion,
            latitudeDelta: MapHelper.getLatLongDelta(
                currentZoomLevel,
                selectedRegion.latitude
            )[1],
            longitudeDelta: MapHelper.getLatLongDelta(
                currentZoomLevel,
                selectedRegion.latitude
            )[0]
        };

        return zoomedInRegion;
    };
}