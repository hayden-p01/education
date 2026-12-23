import { fullEntries } from '../content/registry'
import { config } from '../content/snowman/config'
import { snowmanEntries } from '../content/snowman'
import { makeTrack } from '../track/trackRegistry'

export const track = makeTrack(config, snowmanEntries, fullEntries)
