// src/types/User.ts
export interface Pet {
  name: string;
  breed: string;
  birthday: string;
  color: string;
  favFood: string;
  favActivity: string;
  photo?: string;
}

export interface User {
  id?: string;
  fullName?: string;
  username?: string;
  email?: string;
  token?: string;
  phone?: string;
  pet?: Pet;
}
