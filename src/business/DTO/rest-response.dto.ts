type RestResponse = {
    success: boolean;
    message?: string;
    errorList?: string[];
};

export type RestResponseDto<T = unknown> = RestResponse & {
    response?: T;
};
