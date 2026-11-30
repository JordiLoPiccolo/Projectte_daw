import type { UserCreate } from "../../../APIManagement/Users/Interfaces/UserCreate";
import type { User } from "../../../Model/User";

export interface AddUserFormProps{

    submit: (t: UserCreate) => void;
    user?: User;
}