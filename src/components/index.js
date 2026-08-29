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
import Button from './Button.vue'
import ButtonsGroup from './ButtonsGroup.vue'
import Checkbox from './Checkbox.vue'
import Divider from './Divider.vue'
import Dropdown from './Dropdown.vue'
import DropdownItem from './DropdownItem.vue'
import DropdownRow from './DropdownRow.vue'
import DropdownSubmenu from './DropdownSubmenu.vue'
import FileInput from './FileInput.vue'
import FormField from './FormField.vue'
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
import Select from './Select.vue'
import Slider from './Slider.vue'
import Stepper from './Stepper.vue'
import Toggle from './Toggle.vue'
import Tooltip from './Tooltip.vue'
import Icon from '../icons/Icon.vue'

export {
  Alert as UiAlert,
  Avatar as UiAvatar,
  Badge as UiBadge,
  Button as UiButton,
  ButtonsGroup as UiButtonsGroup,
  Checkbox as UiCheckbox,
  Divider as UiDivider,
  Dropdown as UiDropdown,
  DropdownItem as UiDropdownItem,
  DropdownRow as UiDropdownRow,
  DropdownSubmenu as UiDropdownSubmenu,
  FileInput as UiFileInput,
  FormField as UiFormField,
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
  Select as UiSelect,
  Slider as UiSlider,
  Stepper as UiStepper,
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
  Button,
  ButtonsGroup,
  Checkbox,
  Divider,
  Dropdown,
  DropdownItem,
  DropdownRow,
  DropdownSubmenu,
  FileInput,
  FormField,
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
  Select,
  Slider,
  Stepper,
  Toggle,
  Tooltip,
  Icon,
}
