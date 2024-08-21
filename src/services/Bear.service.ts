import { Asset } from "react-native-image-picker";
import { BearDto, CreateBearDto } from "../business/DTO/bear/bear.dto";
import { RestResponseDto } from "../business/DTO/rest-response.dto";
import { FetchHelper } from "../helpers/fetch.helper";
import { Platform } from "react-native";

// const listMock: BearDto[] = [
//     {
//         spottedAt: new Date().toJSON(),
//         description: "Vazut urs la test", location: {
//             lat: 45.9432,
//             lng: 24.9668
//         },
//         uid: "key-1",
//         votes: {
//             up: 1,
//             down: 0
//         }
//     },
//     {
//         spottedAt: new Date().toJSON(),
//         description: "Vazut urs la test", location: {
//             lat: 45.8432,
//             lng: 24.8668
//         },
//         uid: "key-2",
//         votes: {
//             up: 1,
//             down: 0
//         }
//     }
// ];

export class BearService {
    private static _ROUTE = "/bears";

    public static async list(selectedFilter: string): Promise<BearDto[]> {
        return await FetchHelper.fetchJson(this._ROUTE + "/list", "POST", {
            selectedFilter: selectedFilter
        });
    }

    public static async create(body: CreateBearDto): Promise<BearDto> {
        return await FetchHelper.fetchJson(this._ROUTE, "POST", body);
    }

    public static async thumbs(bearUid: string, dir: "up" | "down"): Promise<RestResponseDto> {
        return await FetchHelper.fetchJson(`${this._ROUTE}/${bearUid}/thumbs/${dir}`, "POST");
    }

    public static async storeImage(body: {
        bearUid: string;
        image: Asset;
    }): Promise<RestResponseDto<{ imageUid: string, url: string }>> {
        const imageUri = Platform.OS === "ios" ? body.image.uri!.replace('file://', '') : body.image.uri;

        const photo = {
            uri: imageUri,
            type: body.image.type,
            name: body.image.fileName,
        };

        const form = new FormData();

        form.append("inputFile", photo);

        return await FetchHelper.fetchFormData(`${this._ROUTE}/${body.bearUid}/store-image`, form);
    }

    public static async getImage(bearUid: string): Promise<string | null> {
        return await FetchHelper.fetchJson(`${this._ROUTE}/${bearUid}/image`, "GET");
    }
}