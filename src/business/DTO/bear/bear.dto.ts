export type BearDto = {
    uid: string;
    description: string;
    votes: {
        up: number;
        down: number;
    }
    location: {
        lat: number;
        lng: number;
    },
    spottedAt: string; // JSON date
    addedBy: {
        name: string,
        reputation: string
    },
    hasSource: boolean;
    source?: {
        from: string | null;
        photoUrl: string | null;
    }
};

export type CreateBearDto = {
    description: string;
    location: {
        lat: number;
        lng: number;
    },
    dateTime: number;
};