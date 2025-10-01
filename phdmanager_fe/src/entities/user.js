import {v4 as uuidv4} from 'uuid';
import bcrypt, { hash } from 'bcrypt'

export class User{
    //class instance variables
    ID;
    name;
    email;
    role=Object.freeze({
        SUPERVISOR:"Supervisor",
        STUDENT:"Student"
    });
    //class constructor
    constructor(name,email,password,role){
        this.id=uuidv4();
        this.name=name;
        this.email=email;
        if(role.toLowerCase==="supervisor")
        {
            role=role.SUPERVISOR
        }
        else if(role.toLowerCase==="student")
        {
            role=role.STUDENT
        }
        
    };
    
    //class methods

    //getters
    getID(){return this.ID};
    getName(){return this.name};
    getEmail(){return this.email};
    getRole(){return this.role};
    
    //setters
    setName(name){this.name=name};
    setEmail(email){this.email=email}
    setRole(role)
    {
        if(role.toLowerCase==="supervisor")
        {
            role=role.SUPERVISOR
        }
        else if(role.toLowerCase==="student")
        {
            role=role.STUDENT
        }
        
    }
    
    
    

}