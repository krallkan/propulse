import { useRouter } from 'expo-router';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radius, spacing } from '../constants/theme';
import { formatMatchTime, formatScore, isLive } from '../services/football';
import { LiveBadge } from './LiveBadge';

interface Props {
  match: any;
  showCompetition?: boolean;
}

export function MatchCard({ match, showCompetition }: Props) {
  const router = useRouter();
  const live = isLive(match.status);
  const time = formatMatchTime(match);
  const score = formatScore(match);

  return (
    <TouchableOpacity
      style={[styles.card, live && styles.cardLive]}
      onPress={() => router.push(`/match/${match.id}`)}
      activeOpacity={0.75}
    >
      {showCompetition && match.competition?.name && (
        <Text style={styles.competition}>{match.competition.name}</Text>
      )}

      <View style={styles.row}>
        {/* Home team */}
        <View style={styles.team}>
          {match.homeTeam?.crest ? (
            <Image source={{ uri: match.homeTeam.crest }} style={styles.crest} />
          ) : null}
          <Text style={styles.teamName} numberOfLines={1}>{match.homeTeam?.shortName || match.homeTeam?.name}</Text>
        </View>

        {/* Score / Time */}
        <View style={styles.center}>
          {live ? (
            <LiveBadge minute={match.minute} />
          ) : (
            <Text style={[styles.score, match.status === 'FINISHED' && styles.scoreFt]}>
              {match.status === 'SCHEDULED' || match.status === 'TIMED' ? time : score}
            </Text>
          )}
          {live && <Text style={styles.scoreLive}>{score}</Text>}
          {!live && (match.status === 'SCHEDULED' || match.status === 'TIMED') && (
            <Text style={styles.time}>{time}</Text>
          )}
          {match.status === 'FINISHED' && (
            <Text style={styles.ft}>FT</Text>
          )}
        </View>

        {/* Away team */}
        <View style={[styles.team, styles.teamRight]}>
          {match.awayTeam?.crest ? (
            <Image source={{ uri: match.awayTeam.crest }} style={styles.crest} />
          ) : null}
          <Text style={styles.teamName} numberOfLines={1}>{match.awayTeam?.shortName || match.awayTeam?.name}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  cardLive: {
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  competition: {
    fontSize: 11,
    color: colors.textDim,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  team: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  teamRight: {
    flexDirection: 'row-reverse',
  },
  crest: {
    width: 28,
    height: 28,
    resizeMode: 'contain',
  },
  teamName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  center: {
    alignItems: 'center',
    minWidth: 72,
    gap: 2,
  },
  score: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  scoreFt: {
    color: colors.text,
  },
  scoreLive: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.5,
  },
  time: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  ft: {
    fontSize: 11,
    color: colors.textDim,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
