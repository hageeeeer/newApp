import axios from "axios"
import type { RegisterSchemaType } from "../scheme/register.scheme"

export async function signUp(values:RegisterSchemaType) {

    const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/users/signup`, values)
    return data
}
