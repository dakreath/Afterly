"use client";

import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import { ChevronRight, GraduationCap, Search } from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { anonymousName, displayName } from "@/lib/names";
import { Avatar } from "@/components/ui/avatar";
import { CoursePicker } from "@/components/ui/course-picker";
import { useUrlFilters } from "@/components/ui/use-url-filters";

const defaultFilters = { course: "all" };

/**
 * Students who offered to help with a course, found by name or course. Asking one of them
 * opens Ask with that course filled in, so the question stays public in a thread like any other.
 * Anonymous students are never listed, and you are not listed to yourself.
 */
export function StudentList() {
  const { state, currentUser } = useDemo();
  const { filters, query, setQuery, setFilters, clearFilters } = useUrlFilters(defaultFilters);
  const courseId = state.courses.some((course) => course.id === filters.course) ? filters.course : "all";
  const normalizedQuery = query.trim().toLowerCase();

  const helpers = state.students
    .filter((student) => student.id !== currentUser.id && student.helpCourseIds?.length && displayName(student) !== anonymousName)
    .map((student) => ({
      student,
      name: displayName(student),
      courses: state.courses.filter((course) => student.helpCourseIds?.includes(course.id)),
    }))
    .filter(({ courses }) => courseId === "all" || courses.some((course) => course.id === courseId))
    .filter(({ name, courses }) =>
      !normalizedQuery || `${name} ${courses.map((course) => `${course.code} ${course.title}`).join(" ")}`.toLowerCase().includes(normalizedQuery),
    )
    .sort((left, right) => left.name.localeCompare(right.name));

  const filtered = normalizedQuery !== "" || courseId !== "all";

  return (
    <div className="screen-stack narrow-feed">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Peer course help</p>
          <h1>Students</h1>
          <p className="page-subtitle">Classmates who offered to help with a course.</p>
        </div>
      </section>

      <div className="feed-stack">
        <section className="feed-toolbar" aria-label="Filter students">
          <label className="search-field">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Search students</span>
            <input onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or course" value={query} />
          </label>
          <CoursePicker
            className="feed-course-picker"
            courses={state.courses}
            includeAll
            onValueChange={(course) => setFilters({ course })}
            placeholder="All courses"
            value={courseId}
          />
        </section>

        <div className="feed-summary">
          <span>{helpers.length} {helpers.length === 1 ? "student" : "students"} can help</span>
          <Link href="/profile">Offer your courses on Profile</Link>
        </div>

        {helpers.length ? (
          <section className="card-grid" aria-label="Students who can help">
            {helpers.map(({ student, name, courses }, index) => {
              // The whole row asks for help: Ask opens with the filtered course, or their first one.
              const askCourse = courses.find((course) => course.id === courseId) ?? courses[0];
              return (
                <Link
                  className="surface-row student-row"
                  href={`/ask?course=${askCourse.id}`}
                  key={student.id}
                  style={{ "--i": index } as CSSProperties}
                  title={`Ask for help with ${askCourse.code}`}
                >
                  <Avatar name={name} photo={student.photo} />
                  <span className="student-row-main">
                    <strong>{name}</strong>
                    {/* Their courses on one line, like the course line in Requests and Notifications. */}
                    <span className="surface-row-meta">
                      <span className="sr-only">Can help with</span>
                      {courses.map((course, courseIndex) => (
                        <Fragment key={course.id}>
                          {courseIndex ? <span aria-hidden="true">·</span> : null}
                          <span className="surface-course" title={course.title}>{course.code}</span>
                        </Fragment>
                      ))}
                    </span>
                  </span>
                  <ChevronRight aria-hidden="true" className="student-row-chevron" size={18} />
                </Link>
              );
            })}
          </section>
        ) : (
          <div className="empty-state">
            <span className="empty-icon"><GraduationCap size={20} /></span>
            <h2>{filtered ? "No students match" : "No one has offered to help yet"}</h2>
            <p>{filtered ? "Try another name or course." : "Offer your own courses on Profile."}</p>
            {filtered ? (
              <button className="text-link" onClick={clearFilters} type="button">Clear filters</button>
            ) : (
              <Link className="text-link" href="/profile">Go to Profile</Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
