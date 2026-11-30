import { useEffect, useState, type SubmitEvent } from "react";
import { ENV } from "../../Config/env";
import type { GETCountry } from "../../APIManagement/Country/interfaces/Country";
import type { AddUserFormProps } from "./Types/AddArtistFormProps";
import type { UserCreate } from "../../APIManagement/Users/Interfaces/UserCreate";


const AddUserFrom = (props:AddUserFormProps) => {

    const [countries, setCountry] = useState<GETCountry[]>([]);

     async function carregarDadesCountries() {
    
            const resposta: Response = await fetch(`${ENV.API_BASE_URL}/countries`);
            const listCountry: GETCountry[] = await resposta.json() as GETCountry[];
            setCountry(listCountry);
        }  
    
        useEffect(
            () => {
                carregarDadesCountries();
    
            }, []
        );
        
    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        const dades = new FormData(event.currentTarget);
        
        const user: UserCreate = {
            email: String(dades.get("email") ?? "").trim(),
            country: String(dades.get("country") ?? "").trim(),
        };
       
        await props.submit(user);
        
    }
    
    return (
        <>
            <h1>Afegir User</h1>
            <form onSubmit={handleSubmit}>
                <p>
                    <label>
                        email:
                        <input
                            type="text"
                            name="email"
                            defaultValue={props.user?.email}
                            required/>
                    </label>
                </p>
                <p>
                    <label>
                        Country:
                        {
                            countries.length > 0
                                ?
                                <select
                                name="country"
                                defaultValue={props.user?.country}
                                required >
                                {
                                    countries.map(
                                         (a: GETCountry) => (
                                             <option key={a.id} value={a.id}>{a.name}</option>
                                         )
                                     )    
                                }
                                </select>
                                :<>Cagant els paisos</>
                        }
                        <button>Add</button> 
                    </label>
                    
                </p>
                <button type="submit"> 
                    Desa
                </button>
            </form>
        </>
    )
}
export default AddUserFrom;