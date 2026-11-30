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
import AppShell from './AppShell.vue'
import Avatar from './Avatar.vue'
import Badge from './Badge.vue'
import Banner from './Banner.vue'
import Breadcrumb from './Breadcrumb.vue'
import Button from './Button.vue'
import Card from './Card.vue'
import Checkbox from './Checkbox.vue'
import ChipsInput from './ChipsInput.vue'
import CodeBlock from './CodeBlock.vue'
import CopyField from './CopyField.vue'
import DescriptionList from './DescriptionList.vue'
import Divider from './Divider.vue'
import Drawer from './Drawer.vue'
import Dropdown from './Dropdown.vue'
import DropdownItem from './DropdownItem.vue'
import DropdownRow from './DropdownRow.vue'
import DropdownSubmenu from './DropdownSubmenu.vue'
import EmptyState from './EmptyState.vue'
import FileInput from './FileInput.vue'
import FormField from './FormField.vue'
import IconTile from './IconTile.vue'
import Input from './Input.vue'
import Kbd from './Kbd.vue'
import ListMenu from './ListMenu.vue'
import ListMenuItem from './ListMenuItem.vue'
import Modal from './Modal.vue'
import Numpad from './Numpad.vue'
import PageHeader from './PageHeader.vue'
import Pagination from './Pagination.vue'
import Popup from './Popup.vue'
import ProgressBar from './ProgressBar.vue'
import Prompt from './Prompt.vue'
import Radio from './Radio.vue'
import SectionHeading from './SectionHeading.vue'
import Segmented from './Segmented.vue'
import Select from './Select.vue'
import Sidebar from './Sidebar.vue'
import SidebarGroup from './SidebarGroup.vue'
import SidebarItem from './SidebarItem.vue'
import Skeleton from './Skeleton.vue'
import Slider from './Slider.vue'
import Spinner from './Spinner.vue'
import SplitPane from './SplitPane.vue'
import StatCard from './StatCard.vue'
import Stepper from './Stepper.vue'
import Table from './Table.vue'
import Tabs from './Tabs.vue'
import ThemeToggle from './ThemeToggle.vue'
import Toast from './Toast.vue'
import Toggle from './Toggle.vue'
import Tooltip from './Tooltip.vue'
import Tree from './Tree.vue'
import VirtualList from './VirtualList.vue'
import Icon from '../icons/Icon.vue'

export {
  Alert as UiAlert,
  AppShell as UiAppShell,
  Avatar as UiAvatar,
  Badge as UiBadge,
  Banner as UiBanner,
  Breadcrumb as UiBreadcrumb,
  Button as UiButton,
  Card as UiCard,
  Checkbox as UiCheckbox,
  ChipsInput as UiChipsInput,
  CodeBlock as UiCodeBlock,
  CopyField as UiCopyField,
  DescriptionList as UiDescriptionList,
  Divider as UiDivider,
  Drawer as UiDrawer,
  Dropdown as UiDropdown,
  DropdownItem as UiDropdownItem,
  DropdownRow as UiDropdownRow,
  DropdownSubmenu as UiDropdownSubmenu,
  EmptyState as UiEmptyState,
  FileInput as UiFileInput,
  FormField as UiFormField,
  IconTile as UiIconTile,
  Input as UiInput,
  Kbd as UiKbd,
  ListMenu as UiListMenu,
  ListMenuItem as UiListMenuItem,
  Modal as UiModal,
  Numpad as UiNumpad,
  PageHeader as UiPageHeader,
  Pagination as UiPagination,
  Popup as UiPopup,
  ProgressBar as UiProgressBar,
  Prompt as UiPrompt,
  Radio as UiRadio,
  SectionHeading as UiSectionHeading,
  Segmented as UiSegmented,
  Select as UiSelect,
  Sidebar as UiSidebar,
  SidebarGroup as UiSidebarGroup,
  SidebarItem as UiSidebarItem,
  Skeleton as UiSkeleton,
  Slider as UiSlider,
  Spinner as UiSpinner,
  SplitPane as UiSplitPane,
  StatCard as UiStatCard,
  Stepper as UiStepper,
  Table as UiTable,
  Tabs as UiTabs,
  ThemeToggle as UiThemeToggle,
  Toast as UiToast,
  Toggle as UiToggle,
  Tooltip as UiTooltip,
  Tree as UiTree,
  VirtualList as UiVirtualList,
  Icon as UiIcon,
}

export const components = {
  Alert,
  AppShell,
  Avatar,
  Badge,
  Banner,
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  ChipsInput,
  CodeBlock,
  CopyField,
  DescriptionList,
  Divider,
  Drawer,
  Dropdown,
  DropdownItem,
  DropdownRow,
  DropdownSubmenu,
  EmptyState,
  FileInput,
  FormField,
  IconTile,
  Input,
  Kbd,
  ListMenu,
  ListMenuItem,
  Modal,
  Numpad,
  PageHeader,
  Pagination,
  Popup,
  ProgressBar,
  Prompt,
  Radio,
  SectionHeading,
  Segmented,
  Select,
  Sidebar,
  SidebarGroup,
  SidebarItem,
  Skeleton,
  Slider,
  Spinner,
  SplitPane,
  StatCard,
  Stepper,
  Table,
  Tabs,
  ThemeToggle,
  Toast,
  Toggle,
  Tooltip,
  Tree,
  VirtualList,
}
