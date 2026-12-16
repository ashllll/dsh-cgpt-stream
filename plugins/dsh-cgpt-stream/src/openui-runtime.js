// Bundled into client.js and loaded lazily inside the DSH plugin factory.
// React and React DOM stay external so the whole page uses DSH's single copy.
import { Renderer } from '@openuidev/react-lang'
import { openuiChatLibrary } from '@openuidev/react-ui/genui-lib'
import styles from '@openuidev/react-ui/styles/index.css'

export { Renderer, openuiChatLibrary as library, styles }
