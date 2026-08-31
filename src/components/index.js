/**
 * Real component imports, re-exported under the default `Ui` prefix.
 *
 * The prefix is baked into the export names so that `import { UiButton }`
 * reads the same as `<UiButton>` in a template. Consumers who register the
 * library with a different prefix still import these names — only the
 * globally registered tag changes.
 *
 * `../manifest.js` carries the same list as plain data for build-time
 * consumers; `scripts/verify.mjs` keeps the two in sync.
 */
import Alert from './Alert.vue'
import Avatar from './Avatar.vue'
import Badge from './Badge.vue'
import Banner from './Banner.vue'
import Breadcrumb from './Breadcrumb.vue'
import Button from './Button.vue'
import ButtonsGroup from './ButtonsGroup.vue'
import Card from './Card.vue'
import Checkbox from './Checkbox.vue'
import CodeBlock from './CodeBlock.vue'
import ComparisonTable from './ComparisonTable.vue'
import Divider from './Divider.vue'
import Dropdown from './Dropdown.vue'
import DropdownItem from './DropdownItem.vue'
import DropdownRow from './DropdownRow.vue'
import DropdownSubmenu from './DropdownSubmenu.vue'
import FileInput from './FileInput.vue'
import FormField from './FormField.vue'
import IconTile from './IconTile.vue'
import Input from './Input.vue'
import Kbd from './Kbd.vue'
import ListMenu from './ListMenu.vue'
import ListMenuItem from './ListMenuItem.vue'
import Modal from './Modal.vue'
import Numpad from './Numpad.vue'
import Popup from './Popup.vue'
import ProgressBar from './ProgressBar.vue'
import Prompt from './Prompt.vue'
import Radio from './Radio.vue'
import SectionHeading from './SectionHeading.vue'
import Segmented from './Segmented.vue'
import Select from './Select.vue'
import Slider from './Slider.vue'
import Spinner from './Spinner.vue'
import Stepper from './Stepper.vue'
import ThemeToggle from './ThemeToggle.vue'
import Toast from './Toast.vue'
import Toggle from './Toggle.vue'
import Tooltip from './Tooltip.vue'
import Icon from '../icons/Icon.vue'

export {
  Alert as UiAlert,
  Avatar as UiAvatar,
  Badge as UiBadge,
  Banner as UiBanner,
  Breadcrumb as UiBreadcrumb,
  Button as UiButton,
  ButtonsGroup as UiButtonsGroup,
  Card as UiCard,
  Checkbox as UiCheckbox,
  CodeBlock as UiCodeBlock,
  ComparisonTable as UiComparisonTable,
  Divider as UiDivider,
  Dropdown as UiDropdown,
  DropdownItem as UiDropdownItem,
  DropdownRow as UiDropdownRow,
  DropdownSubmenu as UiDropdownSubmenu,
  FileInput as UiFileInput,
  FormField as UiFormField,
  IconTile as UiIconTile,
  Input as UiInput,
  Kbd as UiKbd,
  ListMenu as UiListMenu,
  ListMenuItem as UiListMenuItem,
  Modal as UiModal,
  Numpad as UiNumpad,
  Popup as UiPopup,
  ProgressBar as UiProgressBar,
  Prompt as UiPrompt,
  Radio as UiRadio,
  SectionHeading as UiSectionHeading,
  Segmented as UiSegmented,
  Select as UiSelect,
  Slider as UiSlider,
  Spinner as UiSpinner,
  Stepper as UiStepper,
  ThemeToggle as UiThemeToggle,
  Toast as UiToast,
  Toggle as UiToggle,
  Tooltip as UiTooltip,
  Icon as UiIcon,
}

/**
 * Base-name -> component map, used by the Vue plugin to register everything
 * under whatever prefix the host chose.
 * @type {Record<string, import('vue').Component>}
 */
export const components = {
  Alert,
  Avatar,
  Badge,
  Banner,
  Breadcrumb,
  Button,
  ButtonsGroup,
  Card,
  Checkbox,
  CodeBlock,
  ComparisonTable,
  Divider,
  Dropdown,
  DropdownItem,
  DropdownRow,
  DropdownSubmenu,
  FileInput,
  FormField,
  IconTile,
  Input,
  Kbd,
  ListMenu,
  ListMenuItem,
  Modal,
  Numpad,
  Popup,
  ProgressBar,
  Prompt,
  Radio,
  SectionHeading,
  Segmented,
  Select,
  Slider,
  Spinner,
  Stepper,
  ThemeToggle,
  Toast,
  Toggle,
  Tooltip,
  Icon,
}
