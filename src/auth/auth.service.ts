import { BadRequestException, ConflictException, Get, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';


@Injectable()
export class AuthService {
    constructor(
        @InjectModel(User.name) private userModel: Model<UserDocument>, private jwtService: JwtService
    ){}

    async signup(email: string, password: string){
        try{ 
    
            const existingUser = await this.userModel.findOne({})
            if(existingUser){
                throw new ConflictException('User with this email already exists, please login instead')
            }

            const hash = await bcrypt.hash(password, 10) //to add more values in password to make it secure
        const user = new this.userModel({email, 
            password: hash
        });
        console.log('User to be saved:', user); // Debugging log
        const savedUser=await user.save();
           console.log('usersaved' ,savedUser.toObject())
        const {password:_, ...result} = savedUser.toObject();
        console.log({_})

        return{
            success: true,
        message: 'User registerd successfully',
        data: result
    } ;
    } 
    
    catch(error: any){
        if(error.code ===11000){
            throw new ConflictException('User with this email already exists')
        }
        if(error.name ==='ValidationError'){
            const message = Object.values(error.errors).map((err: any) => err.message);
            throw new BadRequestException(message.join(', '))
        }
        if(error instanceof ConflictException || error instanceof BadRequestException){
            throw error
        }
        throw new BadRequestException('An unexpected error occurred during signup')
    }
       
    }
;
    async login (email: string, password: string){
        const user= await this.userModel.findOne({
            email
        });
        
        if(!user){
            throw new NotFoundException('You are not registered, please signup first')
        }

        const isMatch = await bcrypt.compare(password, user.password)
        if(!isMatch){
            throw new UnauthorizedException('Invalid credentials, Please check your password')
        }

        const payload = {email: user.email, sub: user._id.toString(), userId:user._id.toString()}
        return {
            success: true,
            message:'Login Successful',
            access_token: this.jwtService.sign(payload),
            user:{
                email: user.email,
                id: user._id
            }
        }
    }

    //validate and extract user token

    async validateUser(userId: string){
        return this.userModel.findById(userId).select('-password');
    }

    //to verify token and get user

    async verifyTokenAndgetuser(token:string){
        try{
            const decoded = this.jwtService.verify(token);
            const user = await this.userModel.findById(decoded.sub).select('-password')
            if(!user){
                throw new UnauthorizedException('User not found')
            }
            return user
        }
        catch(error){
            throw new UnauthorizedException('Invalid or expired token')
        }
    }

    async getAllUsers(){
        try{
            //find all users and exclude password

            const users = await this.userModel.find().select('-password')
            
            if(!users || users.length === 0){
                throw new NotFoundException('User not found')
            }
            return {
                success: true,
                message: 'Users retrieved successfully',
                count: users.length,
                data: users
            }
        }
        catch(error: any){
            if(error instanceof NotFoundException){
                throw error
            }
            throw new BadRequestException('Failed to retrieve user' + error.message)

        }
    }
    

}
