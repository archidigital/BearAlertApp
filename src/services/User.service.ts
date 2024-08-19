import { RestResponseDto } from "../business/DTO/rest-response.dto";
import { UserInfo } from "../business/DTO/user/user.dto";
import { FetchHelper } from "../helpers/fetch.helper";

export class UserService {
    private static _ROUTE = "/users"

    public static async upsertUserInfo(newUser: UserInfo): Promise<RestResponseDto<string>> {
        return await FetchHelper.fetchJson(this._ROUTE + "/upsert", "POST", newUser);
    }

    public static async userEnableNotifications(userUid: string, notificationToken: string): Promise<RestResponseDto> {
        return await FetchHelper.fetchJson(`${this._ROUTE}/${userUid}/enable-notifications`, "POST", { token: notificationToken });
    }
}