import { RestResponseDto } from "../business/DTO/rest-response.dto";
import { UserInfo, UserInfoDto } from "../business/DTO/user/user.dto";
import { FetchHelper } from "../helpers/fetch.helper";

export class UserService {
    private static _ROUTE = "/users";

    public static async userEnableNotifications(notificationToken: string): Promise<RestResponseDto> {
        return await FetchHelper.fetchJson(`${this._ROUTE}/enable-notifications`, "POST", { token: notificationToken });
    }

    public static async userDisableNotifications(): Promise<RestResponseDto> {
        return await FetchHelper.fetchJson(`${this._ROUTE}/disable-notifications`, "POST");
    }

    public static async userUpdateSettings(radius: number): Promise<RestResponseDto> {
        return await FetchHelper.fetchJson(`${this._ROUTE}/update-settings`, "POST", { radius: radius });
    }

    public static async getUserInfo(): Promise<UserInfoDto> {
        return await FetchHelper.fetchJson(`${this._ROUTE}/me`, "GET");
    }
}