import csv
import io
import re

from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from .models import Student, ClearanceRequirement, CounselingRecord
from .serializers import StudentSerializer, StudentDetailSerializer, ClearanceRequirementSerializer


class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['student_id', 'first_name', 'last_name', 'course']
    ordering_fields = ['last_name', 'student_id', 'year_level', 'created_at']

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return StudentDetailSerializer
        return StudentSerializer

    @action(detail=False, methods=['get'])
    def pending(self, request):
        pending = self.get_queryset().filter(status='pending')
        serializer = self.get_serializer(pending, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def completed(self, request):
        completed = self.get_queryset().filter(status='completed')
        serializer = self.get_serializer(completed, many=True)
        return Response(serializer.data)

    @action(
        detail=False,
        methods=['post'],
        url_path='import',
        parser_classes=[MultiPartParser, FormParser],
        permission_classes=[IsAuthenticated],
    )
    def import_students(self, request):
        uploaded_file = request.FILES.get('file')
        if not uploaded_file:
            return Response({'detail': 'Please upload a CSV file.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            raw_text = uploaded_file.read().decode('utf-8-sig')
        except UnicodeDecodeError:
            return Response({'detail': 'CSV file must be UTF-8 encoded.'}, status=status.HTTP_400_BAD_REQUEST)

        reader = csv.DictReader(io.StringIO(raw_text))
        if not reader.fieldnames:
            return Response({'detail': 'CSV file is missing headers.'}, status=status.HTTP_400_BAD_REQUEST)

        normalized_headers = {
            self._normalize_header(header): header
            for header in reader.fieldnames
        }
        required_fields = ['student_id', 'first_name', 'last_name', 'course', 'year_level', 'address']
        missing_fields = [field for field in required_fields if field not in normalized_headers]
        if missing_fields:
            return Response(
                {
                    'detail': 'CSV file is missing required columns.',
                    'missing_fields': missing_fields,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        created_count = 0
        updated_count = 0
        errors = []

        for index, row in enumerate(reader, start=2):
            student_data = self._extract_student_row(row)
            student_id = student_data.get('student_id')

            if not student_id:
                errors.append({'row': index, 'detail': 'Student ID is required.'})
                continue

            year_level_value = student_data.get('year_level')
            try:
                year_level = int(str(year_level_value).strip())
            except (TypeError, ValueError):
                errors.append({'row': index, 'student_id': student_id, 'detail': 'Year level must be a number.'})
                continue

            status_value = str(student_data.get('status') or Student.STATUS_PENDING).strip().lower()
            if status_value not in dict(Student.STATUS_CHOICES):
                status_value = Student.STATUS_PENDING

            defaults = {
                'first_name': str(student_data.get('first_name', '')).strip(),
                'last_name': str(student_data.get('last_name', '')).strip(),
                'middle_name': str(student_data.get('middle_name', '')).strip(),
                'course': str(student_data.get('course', '')).strip(),
                'year_level': year_level,
                'address': str(student_data.get('address', '')).strip(),
                'email': str(student_data.get('email', '')).strip(),
                'phone': str(student_data.get('phone', '')).strip(),
                'status': status_value,
            }

            missing_required = [
                field for field in ['first_name', 'last_name', 'course', 'address']
                if not defaults[field]
            ]
            if missing_required:
                errors.append({
                    'row': index,
                    'student_id': student_id,
                    'detail': f"Missing required values: {', '.join(missing_required)}.",
                })
                continue

            _, created = Student.objects.update_or_create(student_id=student_id, defaults=defaults)
            if created:
                created_count += 1
            else:
                updated_count += 1

        return Response(
            {
                'created': created_count,
                'updated': updated_count,
                'errors': errors[:25],
                'has_errors': bool(errors),
            },
            status=status.HTTP_200_OK if created_count or updated_count else status.HTTP_400_BAD_REQUEST,
        )

    def _extract_student_row(self, row):
        aliases = {
            'student_id': {'student_id', 'studentid', 'student id', 'student_no', 'student number', 'id'},
            'first_name': {'first_name', 'firstname', 'first name', 'given_name', 'given name'},
            'middle_name': {'middle_name', 'middlename', 'middle name'},
            'last_name': {'last_name', 'lastname', 'last name', 'surname', 'family_name', 'family name'},
            'course': {'course', 'program', 'degree'},
            'year_level': {'year_level', 'year level', 'year'},
            'address': {'address', 'home address'},
            'email': {'email', 'email address'},
            'phone': {'phone', 'contact number', 'contact', 'mobile'},
            'status': {'status'},
        }

        normalized_row = {}
        for key, value in row.items():
            normalized_row[self._normalize_header(key)] = value

        extracted = {}
        for canonical_key, candidates in aliases.items():
            for candidate in candidates:
                normalized_candidate = self._normalize_header(candidate)
                if normalized_candidate in normalized_row:
                    extracted[canonical_key] = normalized_row[normalized_candidate]
                    break
            else:
                extracted[canonical_key] = ''
        return extracted

    @staticmethod
    def _normalize_header(value):
        return re.sub(r'[^a-z0-9]+', '_', str(value).strip().lower()).strip('_')


class ClearanceRequirementViewSet(viewsets.ModelViewSet):
    queryset = ClearanceRequirement.objects.all()
    serializer_class = ClearanceRequirementSerializer
