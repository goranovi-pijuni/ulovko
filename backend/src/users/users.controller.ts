import { Body, Controller, Get, Patch, Req, Res, UseGuards } from '@nestjs/common';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard.js';
import { ApiCookieAuth, ApiOkResponse, ApiOperation, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { UserProfileDto } from './dto/user-profile.dto.js';
import type { Request } from 'express';
import { UsersService } from './users.service.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) {}    

    @Get('me') // Get ulovko/api/users/me
    @UseGuards(AuthenticatedGuard)
    @ApiCookieAuth('session')
    @ApiOperation({ summary: 'Profil prijavljenog korisnika' })
    @ApiOkResponse({ type: UserProfileDto })
    @ApiUnauthorizedResponse({ description: 'Potrebna je prijava' })
    getProfile(@Req() req: Request): UserProfileDto {
        return UserProfileDto.fromUser(req.user!);
    }

    @Patch('me')
    @UseGuards(AuthenticatedGuard)
    @ApiCookieAuth('session')
    @ApiOperation({ summary: 'Ažuriranje profila prijavljenog korisnika' })
    @ApiOkResponse({ type: UserProfileDto })
    @ApiUnauthorizedResponse({ description: 'Potrebna je prijava' })
    updateMyProfile(
        @Req() req: Request,
        @Body() dto: UpdateProfileDto,
    ) {
        return this.usersService.updateProfile(req.user!.id, dto,);
    }

    @Get('me/participation')
    @UseGuards(AuthenticatedGuard)
    @ApiCookieAuth('session')
    @ApiOperation({ summary: 'Povijest sudjelovanja korisnika' })
    getMyParticipation(@Req() req: Request){
        return this.usersService.getParticipation(req.user!.id);
    }
}
