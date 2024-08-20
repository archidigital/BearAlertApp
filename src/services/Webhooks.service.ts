import { GeolocationResponse } from "@react-native-community/geolocation";
import { DeviceLogDto } from "../business/DTO/logs/device-log.dto";
import { FetchHelper } from "../helpers/fetch.helper";

export class WebhookService {
    private static _ROUTE = "/webhooks";

    public static toDomain(devicePosition: GeolocationResponse): DeviceLogDto {
        return {
            coords: {
                accuracy: devicePosition.coords.accuracy,
                altitude: devicePosition.coords.altitude,
                altitudeAccuracy: devicePosition.coords.altitudeAccuracy,
                heading: devicePosition.coords.heading,
                latitude: devicePosition.coords.latitude,
                longitude: devicePosition.coords.longitude,
                speed: devicePosition.coords.speed,
            },
            timestamp: devicePosition.timestamp,
        }
    }

    public static async sendLog(userUid: string, body: DeviceLogDto): Promise<void> {
        return await FetchHelper.fetchJson(`${this._ROUTE}/device-logs/${userUid}`, "POST", body);
    }
}