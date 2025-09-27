import {v4 as uuidv4} from 'uuid';
import bcrypt, { hash } from 'bcrypt'
class User{
    //class instance variables
    ID;
    name;
    email;
    password;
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
        this.password=this.hashPassword(password)
    };
    
    //class methods

    //getters
    getID(){return this.ID};
    getName(){return this.name};
    getEmail(){return this.email};
    getRole(){return this.role};
    getPassword(){return this.password};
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
    setPassword(password)
    {
        this.password=this.hashPassword(password)
    }

    
    async hashPassword(password)
    {
        //hash the password using 10 salt rounds
        //use await to ensure hashing doesn't affect server's ability to handle new requests
        return await bcrypt.hash(password,10)
    }
    
    

}