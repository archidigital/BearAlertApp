import { RestResponseDto } from "../business/DTO/rest-response.dto";
import { UserInfo } from "../business/DTO/user/user.dto";
import { FetchHelper } from "../helpers/fetch.helper";

export class AuthService {
    private static _ROUTE = "/auth";

    public static async authenticate(userInfo: UserInfo): Promise<RestResponseDto<{ authToken: string }>> {
        const res: RestResponseDto<{ authToken: string }> = await FetchHelper.fetchJson(this._ROUTE, "POST", userInfo);
        if (res.response?.authToken) {
            FetchHelper.AUTH_TOKEN = res.response?.authToken;
        }
        return res;
    }
}