// models/User.js                                                                                                                                          
import { DataTypes } from 'sequelize';                                                                                                                     
import sequelize from '../config/database.js';                                                                                                             
                                                                                                                                                            
 const User = sequelize.define('User', {                                                                                                                    
   id: {                                                                                                                                                    
     type: DataTypes.INTEGER,                                                                                                                               
     primaryKey: true,                                                                                                                                      
     autoIncrement: true                                                                                                                                    
   },                                                                                                                                                       
   name: {                                                                                                                                                  
     type: DataTypes.STRING(100),                                                                                                                           
     allowNull: false,                                                                                                                                      
     validate: {                                                                                                                                            
       notEmpty: {                                                                                                                                          
         msg: 'Le nom ne peut pas être vide'                                                                                                                
       },                                                                                                                                                   
       len: {                                                                                                                                               
         args: [2, 100],                                                                                                                                    
         msg: 'Le nom doit contenir entre 2 et 100 caractères'                                                                                              
       }                                                                                                                                                    
     }                                                                                                                                                      
   },                                                                                                                                                       
   email: {                                                                                                                                                 
     type: DataTypes.STRING(150),                                                                                                                           
     allowNull: false,                                                                                                                                      
     unique: {                                                                                                                                              
       msg: 'Cet email est déjà utilisé'                                                                                                                    
     },                                                                                                                                                     
     validate: {                                                                                                                                            
       isEmail: {                                                                                                                                          
        msg: 'Format email invalide'                                                                                                                       
       },                                                                                                                                                   
       notEmpty: {                                                                                                                                          
         msg: 'L\'email ne peut pas être vide'                                                                                                              
       }                                                                                                                                                    
     }                                                                                                                                                      
   },                                                                                                                                                       
   password: {                                                                                                                                              
     type: DataTypes.STRING(255),                                                                                                                           
     allowNull: false,                                                                                                                                      
     validate: {                                                                                                                                            
       notEmpty: {                                                                                                                                          
         msg: 'Le mot de passe ne peut pas être vide'                                                                                                       
       },                                                                                                                                                   
       len: {                                                                                                                                               
         args: [6, 255],                                                                                                                                    
         msg: 'Le mot de passe doit contenir au moins 6 caractères'                                                                                         
       }                                                                                                                                                    
     }                                                                                                                                                      
   },                                                                                                                                                       
   role: {                                                                                                                                                  
     type: DataTypes.ENUM('user', 'admin', 'manager'),                                                                                                      
     defaultValue: 'user',                                                                                                                                  
     allowNull: false                                                                                                                                       
   },                                                                                                                                                       
   isActive: {                                                                                                                                              
     type: DataTypes.BOOLEAN,                                                                                                                               
     defaultValue: true                                                                                                                                     
   }                                                                                                                                                        
 }, {                                                                                                                                                       
   tableName: 'users',                                                                                                                                      
   timestamps: true,                                                                                                                                        
   paranoid: true,                                                                                                                                          
   underscored: true                                                                                                                                        
 });                                                                                                                                                        
                                                                                                                                                            
 export default User;