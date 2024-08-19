import { RestResponseDto } from "../business/DTO/rest-response.dto";
import { UserInfo, UserInfoDto } from "../business/DTO/user/user.dto";
import { FetchHelper } from "../helpers/fetch.helper";

export class UserService {
    private static _ROUTE = "/users"

    public static async upsertUserInfo(newUser: UserInfo): Promise<RestResponseDto<string>> {
        return await FetchHelper.fetchJson(this._ROUTE + "/upsert", "POST", newUser);
    }

    public static async userEnableNotifications(userUid: string, notificationToken: string): Promise<RestResponseDto> {
        return await FetchHelper.fetchJson(`${this._ROUTE}/${userUid}/enable-notifications`, "POST", { token: notificationToken });
    }

    public static async userDisableNotifications(userUid: string): Promise<RestResponseDto> {
        return await FetchHelper.fetchJson(`${this._ROUTE}/${userUid}/disable-notifications`, "POST");
    }

    public static async userUpdateSettings(userUid: string, radius: number): Promise<RestResponseDto> {
        return await FetchHelper.fetchJson(`${this._ROUTE}/${userUid}/update-settings`, "POST", { radius: radius });
    }

    public static async getUserInfo(userUid: string): Promise<UserInfoDto> {
        return await FetchHelper.fetchJson(`${this._ROUTE}/${userUid}`, "GET");
    }
}