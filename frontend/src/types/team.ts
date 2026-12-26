export interface TeamMember {
  User_Id: string;
  Role: string;
}

export interface Team {
  Team_Id: string;
  Team_Name: string;
  Members: TeamMember[];
}
