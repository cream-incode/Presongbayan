// need useState so the component can remember if the password is showing or hidden. it's a react hook that gives you a value and a function to change it.
import { useState } from "react";
// Eye = "password is hidden, click to show", EyeOff = the opposite. these are just icons from lucide-react, same package you already use for Lock and Mail.
import { Eye, EyeOff, Lock } from "lucide-react";
// reusing your own Input so the styling matches every other field. no need to make a new input from scratch.
import { Input } from "@/components/ui/input";

// these are all the props the parent page passes in. name is optional since only the register page needs it for that one update() handler.
type PasswordInputProps = {
	id: string;
	name?: string;
	value: string;
	onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
	placeholder?: string;
	autoComplete?: string;
	autoFocus?: boolean;
};

export function PasswordInput({
	id,
	name,
	value,
	onChange,
	placeholder = "••••••••", // default dots so pages don't have to type it every time. you can still override it per page.
	autoComplete = "current-password", // browsers use this to autofill saved passwords. register pages pass "new-password" instead.
	autoFocus = false,
}: PasswordInputProps) {
	// false = hidden (dots), true = visible (plain text). starts hidden so nobody sees it by accident.
	const [show, setShow] = useState(false);

	return (
		// relative here so the icons can be positioned absolutely inside this box. same trick you already use in your pages.
		<div className="relative">
			{/* the lock icon on the left, same as before. pointer-events-none so clicking it doesn't steal focus from the input. */}
			<Lock
				className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
				aria-hidden="true"
			/>
			<Input
				id={id}
				name={name}
				// this is the magic line. type flips between "text" (shows the password) and "password" (shows dots) depending on show.
				type={show ? "text" : "password"}
				autoComplete={autoComplete}
				autoFocus={autoFocus}
				placeholder={placeholder}
				value={value}
				onChange={onChange}
				// pr-10 adds padding on the right so long passwords don't slide under the eye button.
				className="h-12 pl-10 pr-10"
				required
			/>
			{/* type="button" is important. without it the button would submit the form every time you click the eye. */}
			<button
				type="button"
				// flips show to the opposite value each click. the (s) => !s style is safer than using show directly.
				onClick={() => setShow((s) => !s)}
				// screen readers read this since the button has no text, only an icon. it changes with the state so it's always accurate.
				aria-label={show ? "Hide password" : "Show password"}
				className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
			>
				{/* if the password is showing we display EyeOff (click to hide), otherwise Eye (click to show). */}
				{show ? (
					<EyeOff className="h-4 w-4" aria-hidden="true" />
				) : (
					<Eye className="h-4 w-4" aria-hidden="true" />
				)}
			</button>
		</div>
	);
}
