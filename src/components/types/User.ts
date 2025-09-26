export interface Pet {
  id?: number | string;
  name: string;
  breed?: string;
  birthday?: string; 
  gender?: string | null;
  spayed?: string;
  weight?: string;
  color?: string;
  favFood?: string;
  favActivity?: string;
  photo?: string;  
  userId: number;       

}

export interface Profile {
  id?: number | string;
  fullName: string;
  phone?: string;
  address?: string;
  photo?:string;
  userId: number;
}

export interface User {
  id?: number | string;
  username?: string;
  email?: string;
  role?:string
  token?: string;
  profile?: Profile | null;
  pets?: Pet[] | null;
}