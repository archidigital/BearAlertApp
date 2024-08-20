import { View } from "react-native";
import { MapComponent } from "../components/ios/Map.component";
import { FC, useEffect } from "react";
import DeviceInfo from "react-native-device-info";
import { useMutation } from "@tanstack/react-query";
import { UserInfo } from "../business/DTO/user/user.dto";
import { UserService } from "../services/User.service";


export const HomeScreen: FC<{ userUid?: string; setUserUid(userUid: string): void }> = (props) => {
    const userCreate = useMutation({ mutationFn: (newUser: UserInfo) => UserService.upsertUserInfo(newUser) });

    // store user info
    useEffect(() => {
        (async () => {
            try {
                let deviceId = await DeviceInfo.getDeviceToken();
                const res = await userCreate.mutateAsync({ deviceId: deviceId, os: "ios" });
                if (res.response) props.setUserUid(res.response);
            } catch (e) {
                if ((e as Error).message === "Device check is only available for physical devices") {
                    let deviceId = "DEVELOPMENT-DEVICE";
                    const res = await userCreate.mutateAsync({ deviceId: deviceId, os: "ios" });
                    if (res.response) props.setUserUid(res.response);
                }
            }
        })();
    }, []);

    return (
        <View>
            <MapComponent userUid={props.userUid} />
        </View>
    );
};