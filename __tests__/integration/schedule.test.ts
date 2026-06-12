import { getMatchSchedule } from '@/lib/schedule';
import { prisma } from '@/lib/prisma';

// Simple mock for Prisma to avoid hitting the actual database during integration tests
jest.mock('@/lib/prisma', () => ({
  prisma: {
    match: {
      findMany: jest.fn(),
    },
  },
}));

describe('Schedule Integration', () => {
  it('should fetch and group matches by league', async () => {
    // Arrange: Mock DB response
    const mockMatches = [
      {
        id: '1',
        startTime: new Date(),
        status: 'SCHEDULED',
        homeTeam: { id: 't1', name: 'Team A' },
        awayTeam: { id: 't2', name: 'Team B' },
        league: { id: 'l1', name: 'Premier League', country: 'England' },
      },
    ];
    (prisma.match.findMany as jest.Mock).mockResolvedValue(mockMatches);

    // Act
    const result = await getMatchSchedule(new Date());

    // Assert
    expect(prisma.match.findMany).toHaveBeenCalledTimes(1);
    expect(result.total).toBe(1);
    expect(result.groups).toHaveLength(1);
    expect(result.groups[0].leagueName).toBe('Premier League');
    expect(result.groups[0].matches).toHaveLength(1);
  });
});
