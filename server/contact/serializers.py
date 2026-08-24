from rest_framework import serializers

class ContactSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=200, trim_whitespace=True)
    email = serializers.EmailField()
    subject = serializers.CharField(max_length=500, trim_whitespace=True)
    message = serializers.CharField(max_length=5000, trim_whitespace=True)