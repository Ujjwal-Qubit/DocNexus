import type { Role } from "../constants/roles";

export interface User {
  User_Id: string;
  Name: string;
  Email: string;
  Role: Role;
  Team_Id: string;
}

export interface TeamWithUsers {
  Team_Id: string;
  Team_Name: string;
  Users: User[];
}
