import { ENV } from "../../Config/env";
import type { User } from "../../Model/User";

export async function DeleteUser(User: User) {

    const response: Response = await fetch(`${ENV.API_BASE_URL}/tracks/${User.id}`, {
        method: "DELETE",
        headers: {
            "Content-type": "application/json"
        },
        body: JSON.stringify(User)
    });

    if (!response.ok) {
        return false;
    };
   
};
