"use client";

import { useId, useState, type FocusEvent, type KeyboardEvent } from "react";
import { ChevronDown, Search } from "lucide-react";
import type { Course } from "@/lib/types";

interface CoursePickerProps {
  courses: Course[];
  value: string;
  onValueChange: (value: string) => void;
  id?: string;
  required?: boolean;
  placeholder?: string;
  includeAll?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function CoursePicker({
  courses,
  value,
  onValueChange,
  id,
  required = false,
  placeholder = "Search course name or code",
  includeAll = false,
  className = "",
  ariaLabel,
}: CoursePickerProps) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const selectedCourse = courses.find((course) => course.id === value);
  const normalizedQuery = query.trim().toLowerCase();
  const filteredCourses = courses.filter((course) =>
    `${course.code} ${course.title}`.toLowerCase().includes(normalizedQuery),
  );
  const showAllOption = includeAll && (!normalizedQuery || "all courses".includes(normalizedQuery));
  const optionCount = filteredCourses.length + (showAllOption ? 1 : 0);
  const displayValue = query || (value === "all" ? "All courses" : selectedCourse ? `${selectedCourse.code} · ${selectedCourse.title}` : "");

  function chooseCourse(courseId: string) {
    onValueChange(courseId);
    setQuery("");
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setIsOpen(false);
    setQuery("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setIsOpen(false);
      setQuery("");
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => Math.min(index + 1, optionCount - 1));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, -1));
      return;
    }
    if (event.key === "Enter" && isOpen && optionCount > 0) {
      event.preventDefault();
      const selectedIndex = activeIndex < 0 ? 0 : activeIndex;
      if (showAllOption && selectedIndex === 0) {
        chooseCourse("all");
        return;
      }
      const courseIndex = selectedIndex - (showAllOption ? 1 : 0);
      const course = filteredCourses[courseIndex];
      if (course) chooseCourse(course.id);
    }
  }

  return (
    <div className={`course-picker ${className}`} onBlur={handleBlur}>
      <Search aria-hidden="true" className="course-picker-icon" size={15} />
      <input
        aria-activedescendant={isOpen && activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined}
        aria-label={ariaLabel}
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded={isOpen}
        autoComplete="off"
        className="course-picker-input"
        id={id}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(-1);
          setIsOpen(true);
          if (includeAll) {
            if (!event.target.value) onValueChange("all");
          } else {
            onValueChange("");
          }
        }}
        onFocus={(event) => {
          setIsOpen(true);
          event.currentTarget.select();
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        required={required}
        role="combobox"
        value={displayValue}
      />
      <ChevronDown aria-hidden="true" className="course-picker-chevron" size={15} />
      {isOpen ? (
        <div className="course-picker-options" id={listId} role="listbox">
          {showAllOption ? (
            <button
              aria-selected={value === "all"}
              className={`course-picker-option${activeIndex === 0 ? " is-active" : ""}`}
              id={`${listId}-option-0`}
              key="all"
              onClick={() => chooseCourse("all")}
              onMouseDown={(event) => event.preventDefault()}
              role="option"
              type="button"
            >
              All courses
            </button>
          ) : null}
          {filteredCourses.length ? filteredCourses.map((course, index) => {
            const optionIndex = index + (showAllOption ? 1 : 0);
            return (
              <button
                aria-selected={course.id === value}
                className={`course-picker-option${activeIndex === optionIndex ? " is-active" : ""}`}
                id={`${listId}-option-${optionIndex}`}
                key={course.id}
                onClick={() => chooseCourse(course.id)}
                onFocus={() => setActiveIndex(optionIndex)}
                onMouseDown={(event) => event.preventDefault()}
                role="option"
                type="button"
              >
                <strong>{course.code}</strong>
                <span>{course.title}</span>
              </button>
            );
          }) : !showAllOption ? (
            <p className="course-picker-empty">No matching courses</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}