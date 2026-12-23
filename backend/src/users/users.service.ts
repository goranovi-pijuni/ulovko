import { Injectable, NotFoundException } from '@nestjs/common';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { challenges, competitions, solutions, teams, users, userTeamComp } from '../database/schema.js';
import { eq } from 'drizzle-orm';
import { DatabaseService } from '../database/database.service.js';

@Injectable()
export class UsersService {
    constructor(private readonly database: DatabaseService) {}

    async updateProfile(userId: number, dto: UpdateProfileDto) {
        const [updatedUser] = await this.database.db.update(users).set({
            displayName: dto.displayName,
            lastEditTime: new Date(),
        })
        .where(eq(users.id, userId))
        .returning({
            id: users.id,
            email: users.email,
            displayName: users.displayName,
            creationTime: users.creationTime,
            lastEditTime: users.lastEditTime
        });

        if (!updatedUser) {
            throw new NotFoundException('User not found');
        }

        return updatedUser;
    }

    async getTeams(userId: number) {
        return this.database.db
        .selectDistinct({
            id: teams.id,
            name: teams.name,
        })
        .from(userTeamComp)
        .innerJoin(teams, eq(userTeamComp.teamId, teams.id))
        .where(eq(userTeamComp.userId, userId));
    }

    async getCompetitions(userId: number) {
        return this.database.db
            .selectDistinct({
                id: competitions.id,
                name: competitions.compName,
                description: competitions.compDescription,
                startsAt: competitions.compStart,
                endsAt: competitions.compEnd,
            })
            .from(userTeamComp)
            .innerJoin(
                competitions,
                eq(userTeamComp.userId, competitions.id)
            )
            .where(eq(userTeamComp.userId, userId))
    }

    async getSolutions(userId: number) {
        return this.database.db
            .select({
                competitionId: solutions.compId,
                competitionName: competitions.compName,
                challengeId: solutions.challengeId,
                challengeName: challenges.challengeTitle,
                points: challenges.points,
                solveTime: solutions.solveTime,
            })
            .from(solutions)
            .innerJoin(
                challenges, 
                eq(solutions.challengeId, challenges.id)
            )
            .innerJoin(
                competitions,
                eq(solutions.compId, competitions.id)
            )
            .where(eq(solutions.userId, userId))
            .orderBy(solutions.solveTime)
    }

    async getParticipation(userId: number) {
        const [userTeams, userCompetitions, userSolutions] = 
            await Promise.all([this.getTeams(userId), this.getCompetitions(userId), this.getSolutions(userId)]);
    
        return {
            teams: userTeams,
            competitions: userCompetitions,
            solutions: userSolutions,
        };
    }

}
